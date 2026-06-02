import { createSupabaseServerClient } from '@/lib/supabase/server';
import { rateLimit, rateLimitResponse } from '@/lib/security/rateLimit';
import { isValidUUID } from '@/lib/security/validate';

export async function GET(req: Request) {
  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return new Response('Unauthorized', { status: 401 });
  }

  const { allowed } = rateLimit(`export:${user.id}`, 5);
  if (!allowed) return rateLimitResponse();

  const { searchParams } = new URL(req.url);
  const conversationId = searchParams.get('conversationId');
  const format = searchParams.get('format') ?? 'pdf';

  if (!conversationId || !isValidUUID(conversationId)) {
    return new Response('Missing or invalid conversationId', { status: 400 });
  }

  const { data: conversation } = await supabase
    .from('conversations')
    .select('id, subject, chapter, created_at')
    .eq('id', conversationId)
    .eq('user_id', user.id)
    .single();

  if (!conversation) {
    return new Response('Conversation not found', { status: 404 });
  }

  const { data: messages } = await supabase
    .from('messages')
    .select('role, content, created_at')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true })
    .limit(200);

  if (!messages || messages.length === 0) {
    return new Response('No messages to export', { status: 404 });
  }

  const conv = conversation as { subject: string; chapter: string; created_at: string };
  const msgs = messages as { role: string; content: string; created_at: string }[];

  if (format === 'markdown') {
    const md = buildMarkdown(conv, msgs);
    return new Response(md, {
      headers: {
        'Content-Type': 'text/markdown; charset=utf-8',
        'Content-Disposition': `attachment; filename="zyvora-${conv.subject}-${conv.chapter}.md"`
      }
    });
  }

  const html = buildPDFHtml(conv, msgs);
  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Disposition': `attachment; filename="zyvora-${conv.subject}-${conv.chapter}.html"`
    }
  });
}

function buildMarkdown(
  conv: { subject: string; chapter: string; created_at: string },
  messages: { role: string; content: string; created_at: string }[]
): string {
  const lines: string[] = [];
  lines.push(`# ${conv.subject} - ${conv.chapter}`);
  lines.push(`> Exported from Zyvora Tutor on ${new Date().toLocaleDateString('en-NP')}`);
  lines.push(`> Started: ${new Date(conv.created_at).toLocaleString('en-NP')}`);
  lines.push('');
  lines.push('---');
  lines.push('');

  for (const msg of messages) {
    const label = msg.role === 'user' ? '**You:**' : '**Zyvora Tutor:**';
    lines.push(`${label}`);
    lines.push('');
    lines.push(msg.content);
    lines.push('');
    lines.push('---');
    lines.push('');
  }

  lines.push(`*Total messages: ${messages.length}*`);
  return lines.join('\n');
}

function buildPDFHtml(
  conv: { subject: string; chapter: string; created_at: string },
  messages: { role: string; content: string; created_at: string }[]
): string {
  const escapeHtml = (s: string) => s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br>');

  const messageHtml = messages.map(msg => {
    const isUser = msg.role === 'user';
    return `
      <div style="margin-bottom:16px;padding:12px 16px;border-radius:12px;${
        isUser
          ? 'background:#f1f5f9;border:1px solid #e2e8f0;'
          : 'background:#eff6ff;border:1px solid #bfdbfe;'
      }">
        <div style="font-size:11px;font-weight:600;color:${isUser ? '#475569' : '#1d4ed8'};margin-bottom:6px;">
          ${isUser ? 'Student' : 'Zyvora Tutor'}
        </div>
        <div style="font-size:13px;line-height:1.6;color:#1e293b;">
          ${escapeHtml(msg.content)}
        </div>
      </div>`;
  }).join('');

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>${escapeHtml(conv.subject)} - ${escapeHtml(conv.chapter)} | Zyvora Tutor</title>
<style>
  @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 700px; margin: 0 auto; padding: 40px 20px; color: #1e293b; }
  .header { text-align: center; margin-bottom: 32px; padding-bottom: 24px; border-bottom: 2px solid #e2e8f0; }
  .header h1 { font-size: 22px; margin: 0 0 4px; color: #0f172a; }
  .header h2 { font-size: 16px; font-weight: 400; margin: 0; color: #64748b; }
  .meta { font-size: 11px; color: #94a3b8; margin-top: 12px; }
  .footer { text-align: center; margin-top: 32px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #94a3b8; }
</style>
</head>
<body>
<div class="header">
  <h1>${escapeHtml(conv.subject)}</h1>
  <h2>${escapeHtml(conv.chapter)}</h2>
  <div class="meta">Started: ${new Date(conv.created_at).toLocaleString()} | Messages: ${messages.length}</div>
</div>
${messageHtml}
<div class="footer">
  Exported from Zyvora Tutor &mdash; ${new Date().toLocaleDateString()}
  <br>Print this page (Ctrl+P) to save as PDF
</div>
</body>
</html>`;
}
