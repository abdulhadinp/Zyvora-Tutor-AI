import { createSupabaseServerClient } from '@/lib/supabase/server';
import { rateLimit, rateLimitResponse } from '@/lib/security/rateLimit';
import { getPastQuestions, getTopicFrequency, getAvailableSubjects, getAvailableYears } from '@/data/pastQuestions';

export async function GET(req: Request) {
  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return new Response('Unauthorized', { status: 401 });
  }

  const { allowed } = rateLimit(`past-q:${user.id}`, 30);
  if (!allowed) return rateLimitResponse();

  const { searchParams } = new URL(req.url);
  const userClass = (searchParams.get('class') ?? 'SEE') as 'SEE' | 'Plus2';
  const subject = searchParams.get('subject') ?? undefined;
  const chapter = searchParams.get('chapter') ?? undefined;
  const year = searchParams.get('year') ? parseInt(searchParams.get('year')!) : undefined;
  const mode = searchParams.get('mode') ?? 'questions';

  if (mode === 'subjects') {
    return Response.json({ subjects: getAvailableSubjects(userClass) });
  }

  if (mode === 'years') {
    return Response.json({ years: getAvailableYears(userClass, subject) });
  }

  if (mode === 'frequency') {
    if (!subject) return Response.json({ frequency: [] });
    return Response.json({ frequency: getTopicFrequency(userClass, subject) });
  }

  const questions = getPastQuestions({ userClass, subject, chapter, topic: undefined, year });

  return Response.json({
    questions,
    total: questions.length,
    filters: { userClass, subject, chapter, year }
  }, {
    headers: { 'Cache-Control': 'private, max-age=60' }
  });
}
