import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getStudentAnalytics } from '@/lib/analytics/weakAreas';

export async function GET() {
  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return new Response('Unauthorized', { status: 401 });
  }

  try {
    const analytics = await getStudentAnalytics(supabase, user.id);
    return Response.json(analytics, { status: 200 });
  } catch (error) {
    console.error('GET /api/analytics failed', error);
    return Response.json({
      weakAreas: [],
      strongAreas: [],
      overallAccuracy: 0,
      totalStudyTime: 0,
      streakDays: 0,
      topicsToReview: []
    }, { status: 200 });
  }
}
