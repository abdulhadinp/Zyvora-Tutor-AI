import { convertToModelMessages, streamText } from 'ai';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createClient } from '@supabase/supabase-js';
import { getChatModel } from '@/lib/ai/provider';
import { buildChapterRagContext } from '@/lib/rag/chapterContext';

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const conversationId = body.conversationId ?? body.conversation_id ?? body.id ?? body.chatId ?? body.chat_id;
    const subject = body.subject ?? 'General';
    const chapter = body.chapter ?? 'General';
    const studentClass = body.studentClass ?? body.class ?? 'SEE';
    const studentName = body.studentName ?? 'student';
    // optional metadata (not required for processing here)

    const firstMessage = Array.isArray(body.messages) ? body.messages[0] : null;
    const firstMessagePartsText = Array.isArray(firstMessage?.parts)
      ? firstMessage.parts
          .filter((part: { type?: string; text?: string }) => part.type === 'text' && typeof part.text === 'string')
          .map((part: { text?: string }) => part.text ?? '')
          .join('')
      : '';
    const firstMessageText =
      firstMessage?.text ??
      firstMessagePartsText ??
      (typeof firstMessage?.content === 'string' ? firstMessage.content : '') ??
      '';
    const userText = body.text ?? body.prompt ?? firstMessageText;

    if (!userText || !conversationId) {
      return new Response('Missing conversationId or text', { status: 400 });
    }

    const supabase = createSupabaseServerClient();
    const {
      data: { user }
    } = await supabase.auth.getUser();

    let effectiveUser = user;

    // If no session user but a service role key exists, create a temporary dev user
    // and use the service role client for persistence. This enables local testing.
    let adminSupabase: ReturnType<typeof createClient> | null = null;
    if (!effectiveUser) {
      const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      if (serviceKey && url) {
        adminSupabase = createClient(url, serviceKey, { auth: { persistSession: false } });
        try {
          const email = `dev+${Date.now()}@example.com`;
          const pw = Math.random().toString(36).slice(2) + 'A1!';
          // Create a user via admin API (if available in this Supabase client version)
          // use optional chaining to avoid TypeScript lint errors if admin APIs are missing.
          // admin API may not be present in all SDK versions — use a typed unknown cast
          const authWithAdmin = adminSupabase.auth as unknown as { admin?: { createUser?: (...args: unknown[]) => Promise<unknown> } };
          const res = (await authWithAdmin?.admin?.createUser?.({ email, password: pw, email_confirm: true })) as unknown as { data?: unknown; error?: unknown } | undefined;
          const created = res?.data ?? null;
          const createErr = res?.error ?? null;
          if (!createErr && created) {
            effectiveUser = created as unknown as typeof user;
          }
        } catch (e) {
          console.warn('service role user creation failed', e);
        }
      }

      if (!effectiveUser) {
        return new Response('Unauthorized', { status: 401 });
      }
    }

    // Choose client for writes: use adminSupabase if available (service role), otherwise normal supabase
    const writeClient = adminSupabase ?? supabase;

    // Ensure conversation exists (upsert)
    try {
      await writeClient.from('conversations').upsert([
        { id: conversationId, user_id: effectiveUser.id, subject, chapter }
      ]);
    } catch (e) {
      console.warn('upsert conversation failed', e);
    }

    // persist the user message
    try {
      await writeClient.from('messages').insert([
        { conversation_id: conversationId, role: 'user', content: userText }
      ]);
    } catch (e) {
      console.warn('insert user message failed', e);
    }

    const incomingMessages = Array.isArray(body.messages) ? body.messages : [];
    const ragContext = buildChapterRagContext({
      userClass: studentClass === 'Plus2' ? 'Plus2' : 'SEE',
      subject,
      chapter,
      userText
    });

    if (process.env.NVIDIA_NIM_API_KEY) {
      try {
        const result = streamText({
          model: getChatModel(),
          system: buildSystemPrompt({
            subject,
            chapter,
            studentClass,
            studentName,
            ragContext: ragContext.contextText
          }),
          messages: await convertToModelMessages(incomingMessages)
        });

        return result.toUIMessageStreamResponse({
          originalMessages: incomingMessages,
          onFinish: async ({ responseMessage }) => {
            const assistantText = responseMessage.parts
              .map((part) => ('text' in part ? part.text : ''))
              .join('')
              .trim();

            if (!assistantText) {
              return;
            }

            try {
              const s = adminSupabase ?? createSupabaseServerClient();
              await s.from('messages').insert([
                { conversation_id: conversationId, role: 'assistant', content: assistantText }
              ]);
              try {
                const { data: conv } = await s.from('conversations').select('message_count').eq('id', conversationId).single();
                const current = (conv as unknown as { message_count?: number })?.message_count ?? 0;
                await s.from('conversations').update({ message_count: current + 1 }).eq('id', conversationId);
              } catch {}
            } catch (e) {
              console.warn('assistant persistence failed', e);
            }
          }
        });
      } catch (error) {
        console.warn('model stream failed, falling back to local reply', error);
      }
    }

    const fallback = buildQuestionAwareReply(subject, chapter, userText, ragContext);
    try {
      const s = adminSupabase ?? createSupabaseServerClient();
      await s.from('messages').insert([{ conversation_id: conversationId, role: 'assistant', content: fallback }]);
      try {
        const { data: conv } = await s.from('conversations').select('message_count').eq('id', conversationId).single();
        const current = (conv as unknown as { message_count?: number })?.message_count ?? 0;
        await s.from('conversations').update({ message_count: current + 1 }).eq('id', conversationId);
      } catch {}
    } catch (e) {
      console.warn('fallback persistence failed', e);
    }

    const sse = [];
    const textId = `text-${Date.now()}`;
    sse.push(`data: ${JSON.stringify({ type: 'start', messageId: `assistant:${Date.now()}` })}\n\n`);
    sse.push(`data: ${JSON.stringify({ type: 'start-step' })}\n\n`);
    sse.push(`data: ${JSON.stringify({ type: 'text-start', id: textId })}\n\n`);
    sse.push(`data: ${JSON.stringify({ type: 'text-delta', id: textId, delta: fallback })}\n\n`);
    sse.push(`data: ${JSON.stringify({ type: 'text-end', id: textId })}\n\n`);
    sse.push(`data: ${JSON.stringify({ type: 'finish-step' })}\n\n`);
    sse.push(`data: ${JSON.stringify({ type: 'finish' })}\n\n`);
    sse.push('data: [DONE]\n\n');

    return new Response(sse.join(''), { status: 200, headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', 'x-vercel-ai-ui-message-stream': 'v1' } });
  } catch (err) {
    console.error(err);
    return new Response('Internal server error', { status: 500 });
  }
}

function buildQuestionAwareReply(
  subject: string,
  chapter: string,
  userText: string,
  ragContext?: {
    knowledge: {
      shortConceptNotes: string;
      definitions: string[];
      examples: string[];
      formulas: string[];
    };
  }
) {
  const text = userText.trim();
  const normalized = text.toLowerCase();
  const conceptLead = ragContext?.knowledge.shortConceptNotes ?? '';

  if (/\bwhat is metal\b|\bwhat are metals\b|\bmetal\b/.test(normalized) && /chemistry/i.test(subject + ' ' + chapter)) {
    return `Chemistry · ${chapter}: Metals are elements that are usually shiny, hard, malleable, ductile, and good conductors of heat and electricity. If you want, I can also list common properties or examples.`;
  }

  if (/\bwhat is light\b|\blight\b/.test(normalized) && /science|physics/i.test(subject + ' ' + chapter)) {
    return `${subject} · ${chapter}: Light is a form of energy that lets us see objects. It travels in a straight line and can reflect or refract.`;
  }

  if (/\bwhat is\b|\bdefine\b|\bdefinition\b/.test(normalized)) {
    return `${subject} · ${chapter}: ${conceptLead || `${chapter} is the chapter you selected, and your question is asking for a definition. Start with the core idea, then one example.`} If you want, I can give a simple one-line definition of “${text.replace(/^(what is|what are|define|definition of)\s+/i, '')}”.`;
  }

  if (/\bwhy\b/.test(normalized)) {
    return `${subject} · ${chapter}: Because this concept is part of ${chapter}, the key idea is to understand how it works before memorizing details. Ask the question again with one word removed, and I’ll answer it directly.`;
  }

  if (/\bhow\b/.test(normalized)) {
    return `${subject} · ${chapter}: To solve this, break it into 3 steps: identify the concept, apply the rule, then check the result. If you send the exact chapter topic, I’ll walk through it step by step.`;
  }

  if (conceptLead) {
    return `${subject} · ${chapter}: ${conceptLead} I read your question as “${text}”. If you want, I can turn this into a short exam-style answer or a step-by-step explanation.`;
  }

  return `${subject} · ${chapter}: I read your question as “${text}”. I can answer it better if you ask one focused question about this chapter. Try starting with “what is”, “why”, or “how”.`;
}

function buildSystemPrompt({
  subject,
  chapter,
  studentClass,
  studentName,
  ragContext
}: {
  subject: string;
  chapter: string;
  studentClass: string;
  studentName: string;
  ragContext: string;
}) {
  return [
    `You are Zyvora Tutor, a helpful Nepali study assistant for ${studentName}.`,
    `Current class: ${studentClass}.`,
    `Current subject: ${subject}.`,
    `Current chapter: ${chapter}.`,
    'Use the retrieved chapter context first, and keep the answer inside the selected chapter.',
    'Answer the user’s exact question directly.',
    'If the question is unclear, ask one short clarifying question.',
    'Use simple language, short paragraphs, and do not invent facts outside the chapter.',
    `Retrieved chapter context:\n${ragContext}`
  ].join('\n\n');
}
