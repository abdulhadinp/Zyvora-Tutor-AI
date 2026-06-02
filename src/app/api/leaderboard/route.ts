import { createSupabaseServerClient } from '@/lib/supabase/server';
import { rateLimit, rateLimitResponse } from '@/lib/security/rateLimit';

export async function GET() {
  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return new Response('Unauthorized', { status: 401 });
  }

  const { allowed } = rateLimit(`leaderboard:${user.id}`, 20);
  if (!allowed) return rateLimitResponse();

  const { data: topPlayers } = await supabase
    .from('profiles')
    .select('id, full_name, class, xp_total, streak_days, longest_streak, level')
    .order('xp_total', { ascending: false })
    .limit(50);

  const { data: myProfile } = await supabase
    .from('profiles')
    .select('id, full_name, class, xp_total, streak_days, longest_streak, level')
    .eq('id', user.id)
    .single();

  let myRank = 0;
  if (topPlayers && myProfile) {
    const idx = topPlayers.findIndex((p: { id: string }) => p.id === user.id);
    myRank = idx >= 0 ? idx + 1 : 0;
  }

  if (myRank === 0 && myProfile) {
    const { count } = await supabase
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .gt('xp_total', (myProfile as { xp_total: number }).xp_total);
    myRank = (count ?? 0) + 1;
  }

  return Response.json({
    leaderboard: topPlayers ?? [],
    myProfile: myProfile ?? null,
    myRank
  }, {
    headers: { 'Cache-Control': 'private, max-age=30' }
  });
}
