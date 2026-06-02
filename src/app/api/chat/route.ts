import { convertToModelMessages, streamText } from 'ai';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getChatModel } from '@/lib/ai/provider';
import { buildChapterRagContext } from '@/lib/rag/chapterContext';
import { tryLocalAnswer, shouldUseLocalAnswer } from '@/lib/rag/localAnswerEngine';
import { getTokenUsage } from '@/lib/tokens';
import { rateLimit, rateLimitResponse } from '@/lib/security/rateLimit';
import { sanitizeText, sanitizeName, isValidUUID } from '@/lib/security/validate';

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const conversationId = body.conversationId ?? body.conversation_id ?? body.id ?? body.chatId ?? body.chat_id;
    const subject = sanitizeText(body.subject) || 'General';
    const chapter = sanitizeText(body.chapter) || 'General';
    const studentClass = body.studentClass ?? body.class ?? 'SEE';
    const studentName = sanitizeName(body.studentName) || 'student';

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
    const userText = sanitizeText(body.text ?? body.prompt ?? firstMessageText);

    if (!userText || !conversationId) {
      return new Response('Missing conversationId or text', { status: 400 });
    }

    if (!isValidUUID(conversationId)) {
      return new Response('Invalid conversationId format', { status: 400 });
    }

    const supabase = createSupabaseServerClient();
    const {
      data: { user }
    } = await supabase.auth.getUser();

    if (!user) {
      return new Response('Unauthorized', { status: 401 });
    }

    const { allowed } = rateLimit(`chat:${user.id}`, 20);
    if (!allowed) return rateLimitResponse();

    const effectiveUser = user;

    // Check token limit before processing
    try {
      const tokenUsage = await getTokenUsage(supabase, effectiveUser.id);
      if (tokenUsage.isLocked) {
        return Response.json(
          { error: 'TOKEN_LIMIT_REACHED', message: 'Monthly token limit reached. Upgrade your plan or wait for reset.', usage: tokenUsage },
          { status: 429 }
        );
      }
    } catch {}

    const writeClient = supabase;

    // Ensure conversation exists (upsert)
    const { error: convErr } = await writeClient.from('conversations').upsert(
      { id: conversationId, user_id: effectiveUser.id, subject, chapter },
      { onConflict: 'id' }
    );
    if (convErr) {
      console.warn('upsert conversation failed:', convErr.message);
      // Try insert if upsert fails (might be RLS or conflict issue)
      if (convErr.message.includes('duplicate') || convErr.message.includes('conflict')) {
        // Already exists, that's fine
      } else {
        await writeClient.from('conversations').insert([
          { id: conversationId, user_id: effectiveUser.id, subject, chapter }
        ]);
      }
    }

    // persist the user message
    const { error: msgInsertErr } = await writeClient.from('messages').insert([
      { conversation_id: conversationId, role: 'user', content: userText }
    ]);
    if (msgInsertErr) {
      console.warn('insert user message failed:', msgInsertErr.message);
    }

    const incomingMessages = Array.isArray(body.messages) ? body.messages : [];
    const ragContext = buildChapterRagContext({
      userClass: studentClass === 'Plus2' ? 'Plus2' : 'SEE',
      subject,
      chapter,
      userText
    });

    // Try local RAG answer first to save API tokens
    if (shouldUseLocalAnswer(userText)) {
      const localResult = tryLocalAnswer({
        userClass: studentClass === 'Plus2' ? 'Plus2' : 'SEE',
        stream: body.stream ?? null,
        subject,
        chapter,
        userText
      });

      if (localResult.canAnswer && localResult.confidence !== 'low') {
        try {
          const s = createSupabaseServerClient();
          await s.from('messages').insert([
            { conversation_id: conversationId, role: 'assistant', content: localResult.answer, token_count: 0 }
          ]);
        } catch {}

        const sse = buildSSEResponse(localResult.answer);
        return new Response(sse, { status: 200, headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', 'x-vercel-ai-ui-message-stream': 'v1' } });
      }
    }

    if (process.env.NVIDIA_NIM_API_KEY) {
      try {
        // Only send last 6 messages to minimize input tokens
        const recentMessages = incomingMessages.slice(-6);
        const compactContext = compactRagContext(ragContext.contextText, userText);

        const result = streamText({
          model: getChatModel(),
          system: buildSystemPrompt({
            subject,
            chapter,
            studentClass,
            studentName,
            ragContext: compactContext,
            language: body.language ?? 'english'
          }),
          messages: await convertToModelMessages(recentMessages),
          maxOutputTokens: 600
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

            const estimatedTokens = Math.ceil(assistantText.length / 4);
            const tokensInput = Math.ceil(userText.length / 4);
            const tokensOutput = estimatedTokens;

            try {
              const s = createSupabaseServerClient();

              // Save assistant message
              const { error: msgErr } = await s.from('messages').insert([
                { conversation_id: conversationId, role: 'assistant', content: assistantText, token_count: tokensInput + tokensOutput }
              ]);
              if (msgErr && msgErr.message.includes('token_count')) {
                await s.from('messages').insert([
                  { conversation_id: conversationId, role: 'assistant', content: assistantText }
                ]);
              }

              // Record token usage
              const { error: ledgerErr } = await s.from('usage_ledger').insert([{
                user_id: effectiveUser!.id,
                conversation_id: conversationId,
                usage_kind: 'ai_chat',
                questions_spent: 1,
                tokens_used: tokensInput + tokensOutput,
                tokens_input: tokensInput,
                tokens_output: tokensOutput,
                model_name: process.env.NVIDIA_NIM_MODEL ?? 'meta/llama-3.1-70b-instruct'
              }]);
              // Fallback if tokens_input/tokens_output columns not in schema cache
              if (ledgerErr && ledgerErr.message.includes('schema cache')) {
                await s.from('usage_ledger').insert([{
                  user_id: effectiveUser!.id,
                  conversation_id: conversationId,
                  usage_kind: 'ai_chat',
                  questions_spent: 1,
                  tokens_used: tokensInput + tokensOutput,
                  model_name: process.env.NVIDIA_NIM_MODEL ?? 'meta/llama-3.1-70b-instruct'
                }]);
              }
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
      const s = createSupabaseServerClient();
      await s.from('messages').insert([{ conversation_id: conversationId, role: 'assistant', content: fallback }]);
      try {
        const { data: conv } = await s.from('conversations').select('message_count').eq('id', conversationId).single();
        const current = (conv as unknown as { message_count?: number })?.message_count ?? 0;
        await s.from('conversations').update({ message_count: current + 1 }).eq('id', conversationId);
      } catch {}
    } catch (e) {
      console.warn('fallback persistence failed', e);
    }

    const sse = buildSSEResponse(fallback);
    return new Response(sse, { status: 200, headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', 'x-vercel-ai-ui-message-stream': 'v1' } });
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
  const knowledge = ragContext?.knowledge;

  const extractTerm = (q: string): string => {
    return q.replace(/^(what is|what are|define|definition of|meaning of|explain|describe)\s+/i, '')
      .replace(/[?.!]+$/, '').trim();
  };

  const term = extractTerm(normalized);

  if (knowledge) {
    for (const def of knowledge.definitions) {
      const defLower = def.toLowerCase();
      const defTerm = defLower.split(':')[0]?.trim() ?? '';
      if (term && (defLower.includes(term) || defTerm.includes(term) || term.includes(defTerm))) {
        return `**${subject} · ${chapter}**\n\n${def}`;
      }
    }

    for (const formula of knowledge.formulas) {
      if (term && formula.toLowerCase().includes(term)) {
        return `**${subject} · ${chapter}**\n\nFormula: ${formula}\n\n${knowledge.shortConceptNotes}`;
      }
    }

    for (const example of knowledge.examples) {
      if (term && example.toLowerCase().includes(term)) {
        return `**${subject} · ${chapter}**\n\n${example}`;
      }
    }
  }

  if (/\bformula|formulas|all formulas\b/i.test(normalized) && knowledge?.formulas.length) {
    return `**${subject} · ${chapter} — Formulas**\n\n${knowledge.formulas.map((f, i) => `${i + 1}. ${f}`).join('\n')}`;
  }

  if (/\bexample|examples\b/i.test(normalized) && knowledge?.examples.length) {
    return `**${subject} · ${chapter} — Examples**\n\n${knowledge.examples.map((e, i) => `${i + 1}. ${e}`).join('\n')}`;
  }

  if (knowledge?.shortConceptNotes && term) {
    return `**${subject} · ${chapter}**\n\nYour question: "${text}"\n\n${knowledge.shortConceptNotes}\n\nNote: For a detailed answer to "${term}", the AI tutor needs to be connected. Please ensure the AI API key is configured for full answers.`;
  }

  return `**${subject} · ${chapter}**\n\nYour question: "${text}"\n\nI don't have a specific answer for "${term}" in my local knowledge base. Please ensure the AI API key (NVIDIA_NIM_API_KEY) is set in your environment for full AI-powered responses.`;
}

function buildSSEResponse(text: string): string {
  const lines: string[] = [];
  const textId = `text-${Date.now()}`;
  lines.push(`data: ${JSON.stringify({ type: 'start', messageId: `assistant:${Date.now()}` })}\n\n`);
  lines.push(`data: ${JSON.stringify({ type: 'start-step' })}\n\n`);
  lines.push(`data: ${JSON.stringify({ type: 'text-start', id: textId })}\n\n`);
  lines.push(`data: ${JSON.stringify({ type: 'text-delta', id: textId, delta: text })}\n\n`);
  lines.push(`data: ${JSON.stringify({ type: 'text-end', id: textId })}\n\n`);
  lines.push(`data: ${JSON.stringify({ type: 'finish-step' })}\n\n`);
  lines.push(`data: ${JSON.stringify({ type: 'finish' })}\n\n`);
  lines.push('data: [DONE]\n\n');
  return lines.join('');
}

function buildSystemPrompt(opts: {
  subject: string;
  chapter: string;
  studentClass: string;
  studentName: string;
  ragContext: string;
  language?: string;
}) {
  const lang = opts.language ?? 'english';
  let langInstruction = 'Reply in English only.';
  if (lang === 'nepali') langInstruction = 'Reply in Nepali (Devanagari script) only.';
  else if (lang === 'english_nepali') langInstruction = 'Reply in English with some Nepali (romanized) naturally mixed in.';
  else if (lang === 'english_nepali_devanagari') langInstruction = 'Reply in English with key terms in Nepali Devanagari.';

  return `You are Zyvora Tutor for ${opts.studentName} (${opts.studentClass}).
Subject: ${opts.subject} > ${opts.chapter}
${langInstruction}
Rules: Stay in this chapter only. Be concise (2-3 short paragraphs max). Use simple words. For math show steps. Never invent facts.
Context:
${opts.ragContext}`;
}

function compactRagContext(fullContext: string, userQuery: string): string {
  const lines = fullContext.split('\n').filter(Boolean);
  const queryTokens = new Set(
    userQuery.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(w => w.length > 2)
  );

  const scored = lines.map(line => {
    const lineTokens = line.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/);
    let score = 0;
    for (const t of lineTokens) {
      if (queryTokens.has(t)) score++;
    }
    return { line, score };
  });

  // Always include first 2 lines (chapter key + concept notes)
  const essential = scored.slice(0, 2).map(s => s.line);
  const relevant = scored.slice(2)
    .filter(s => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map(s => s.line);

  const result = [...essential, ...relevant].join('\n');
  // Cap at ~500 chars to save tokens
  return result.slice(0, 500);
}
