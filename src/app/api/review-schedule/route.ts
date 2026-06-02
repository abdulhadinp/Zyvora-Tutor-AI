import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getReviewSchedule } from '@/lib/analytics/spacedRepetition';

export async function GET() {
  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return new Response('Unauthorized', { status: 401 });
  }

  try {
    const schedule = await getReviewSchedule(supabase, user.id);
    return Response.json({ schedule }, { status: 200 });
  } catch (error) {
    console.error('GET /api/review-schedule failed', error);
    return Response.json({ schedule: [] }, { status: 200 });
  }
}
