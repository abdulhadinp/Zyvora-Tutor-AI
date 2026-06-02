import { createSupabaseServerClient } from '@/lib/supabase/server';
import { rateLimit, rateLimitResponse } from '@/lib/security/rateLimit';
import { isValidUUID, sanitizeText } from '@/lib/security/validate';

export async function GET() {
  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return new Response('Unauthorized', { status: 401 });
  }

  const { allowed } = rateLimit(`conv-list:${user.id}`, 30);
  if (!allowed) return rateLimitResponse();

  const { data, error } = await supabase
    .from('conversations')
    .select('id, subject, chapter, title, message_count, created_at, updated_at')
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false })
    .limit(50);

  if (error) {
    return Response.json({ conversations: [] });
  }

  return Response.json({ conversations: data ?? [] });
}

export async function PATCH(req: Request) {
  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return new Response('Unauthorized', { status: 401 });
  }

  const body = await req.json() as { id: string; title: string };
  if (!body.id || !body.title || !isValidUUID(body.id)) {
    return new Response('Missing id or title', { status: 400 });
  }

  const title = sanitizeText(body.title).slice(0, 200);
  if (!title) {
    return new Response('Invalid title', { status: 400 });
  }

  const { error } = await supabase
    .from('conversations')
    .update({ title })
    .eq('id', body.id)
    .eq('user_id', user.id);

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return new Response(null, { status: 204 });
}

export async function DELETE(req: Request) {
  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return new Response('Unauthorized', { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');

  if (!id || !isValidUUID(id)) {
    return new Response('Missing or invalid id', { status: 400 });
  }

  await supabase.from('messages').delete().eq('conversation_id', id);
  const { error } = await supabase
    .from('conversations')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id);

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return new Response(null, { status: 204 });
}
