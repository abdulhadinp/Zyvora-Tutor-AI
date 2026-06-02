import { createSupabaseServerClient } from '@/lib/supabase/server';
import { PROFILE_BASE_COLUMNS, mapProfileRowToUserProfile, type ProfileBaseRow } from '@/lib/profile';
import { generateWeeklyReport } from '@/lib/analytics/reportGenerator';

export async function GET() {
  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return new Response('Unauthorized', { status: 401 });
  }

  const { data: profileData } = await supabase
    .from('profiles')
    .select(PROFILE_BASE_COLUMNS)
    .eq('id', user.id)
    .single();

  const profile = mapProfileRowToUserProfile(
    profileData as ProfileBaseRow | null,
    user.id,
    user.user_metadata as Record<string, unknown> | undefined
  );

  if (!profile) {
    return new Response('Profile not found', { status: 404 });
  }

  try {
    const report = await generateWeeklyReport(supabase, user.id, profile.class, profile.stream);
    return Response.json(report, { status: 200 });
  } catch (error) {
    console.error('Report generation failed', error);
    return Response.json({ error: 'Unable to generate report' }, { status: 500 });
  }
}
