import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getTokenUsage } from '@/lib/tokens';
import { rateLimit, rateLimitResponse } from '@/lib/security/rateLimit';

export async function GET() {
  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return new Response('Unauthorized', { status: 401 });
  }

  const { allowed } = rateLimit(`tokens:${user.id}`, 30);
  if (!allowed) return rateLimitResponse();

  try {
    const usage = await getTokenUsage(supabase, user.id);
    return Response.json(usage, {
      headers: { 'Cache-Control': 'private, max-age=5' }
    });
  } catch (error) {
    console.error('GET /api/tokens failed', error);
    return Response.json({
      used: 0,
      limit: 30000,
      remaining: 30000,
      isLocked: false,
      planCode: 'starter',
      resetDate: new Date().toISOString().slice(0, 10)
    });
  }
}
