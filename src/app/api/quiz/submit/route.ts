import { createSupabaseServerClient } from '@/lib/supabase/server';
import { rateLimit, rateLimitResponse } from '@/lib/security/rateLimit';
import { sanitizeText } from '@/lib/security/validate';

interface SubmitAnswer {
  questionId: string;
  selectedKey: string;
  timeSpentSeconds: number;
}

export async function POST(req: Request) {
  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return new Response('Unauthorized', { status: 401 });
  }

  const { allowed } = rateLimit(`quiz-submit:${user.id}`, 10);
  if (!allowed) return rateLimitResponse();

  const body = await req.json() as {
    answers: SubmitAnswer[];
    subject: string;
    chapter: string;
    mode: string;
    sessionDurationSeconds: number;
    questionAnswerMap: Record<string, string>;
  };

  const { answers, subject, chapter, sessionDurationSeconds, questionAnswerMap } = body;
  const safeSubject = sanitizeText(subject);
  const safeChapter = sanitizeText(chapter);

  if (!safeSubject || !safeChapter || !Array.isArray(answers) || answers.length === 0 || answers.length > 50) {
    return new Response('Invalid submission', { status: 400 });
  }

  let correct = 0;
  let wrong = 0;

  for (const answer of answers) {
    const serverCorrectKey = questionAnswerMap?.[answer.questionId];
    if (!serverCorrectKey) continue;

    const isCorrect = answer.selectedKey === serverCorrectKey;
    if (isCorrect) correct++;
    else wrong++;

    if (!answer.questionId.startsWith('gen-')) {
      try {
        await supabase.from('question_attempts').insert([{
          user_id: user.id,
          question_id: answer.questionId,
          selected_answer_text: answer.selectedKey,
          is_correct: isCorrect,
          score: isCorrect ? 1 : 0,
          time_spent_seconds: answer.timeSpentSeconds
        }]);
      } catch {}
    }
  }

  // Update progress with quiz results
  const { data: existing } = await supabase
    .from('progress')
    .select('id, questions_asked, questions_correct, questions_wrong, mastery_score')
    .eq('user_id', user.id)
    .eq('subject', subject)
    .eq('chapter', chapter)
    .single();

  if (existing) {
    const row = existing as { id: string; questions_asked: number; questions_correct: number; questions_wrong: number; mastery_score: number };
    const newAsked = row.questions_asked + answers.length;
    const newCorrect = row.questions_correct + correct;
    const newWrong = row.questions_wrong + wrong;
    const newMastery = Math.min(100, Math.round((newCorrect / Math.max(newAsked, 1)) * 100));

    await supabase.from('progress').update({
      questions_asked: newAsked,
      questions_correct: newCorrect,
      questions_wrong: newWrong,
      mastery_score: newMastery,
      last_studied_at: new Date().toISOString()
    }).eq('id', row.id);
  } else {
    const mastery = Math.round((correct / Math.max(answers.length, 1)) * 100);
    await supabase.from('progress').insert([{
      user_id: user.id,
      subject,
      chapter,
      questions_asked: answers.length,
      questions_correct: correct,
      questions_wrong: wrong,
      mastery_score: mastery,
      last_studied_at: new Date().toISOString()
    }]);
  }

  // Update study session duration
  try {
    const { data: session } = await supabase
      .from('study_sessions')
      .select('id')
      .eq('user_id', user.id)
      .order('started_at', { ascending: false })
      .limit(1)
      .single();

    if (session) {
      await supabase.from('study_sessions').update({
        ended_at: new Date().toISOString(),
        duration_seconds: sessionDurationSeconds,
        questions_answered: answers.length,
        correct_answers: correct
      }).eq('id', (session as { id: string }).id);
    }
  } catch {}

  const accuracy = answers.length > 0 ? Math.round((correct / answers.length) * 100) : 0;

  return Response.json({
    correct,
    wrong,
    total: answers.length,
    accuracy,
    passed: accuracy >= 60,
    grade: accuracy >= 90 ? 'A+' : accuracy >= 80 ? 'A' : accuracy >= 70 ? 'B+' : accuracy >= 60 ? 'B' : accuracy >= 50 ? 'C' : 'D'
  });
}
