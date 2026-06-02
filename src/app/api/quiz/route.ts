import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getChapterKnowledge } from '@/data/chapterKnowledge';

export interface QuizQuestion {
  id: string;
  question: string;
  options: { key: string; text: string }[];
  correctKey: string;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  marks: number;
}

export interface QuizConfig {
  subject: string;
  chapter: string;
  userClass: 'SEE' | 'Plus2';
  stream?: string;
  mode: 'quick' | 'chapter_test' | 'mock_exam';
  questionCount: number;
}

export async function POST(req: Request) {
  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return new Response('Unauthorized', { status: 401 });
  }

  const body = await req.json() as QuizConfig;
  const { subject, chapter, userClass, stream, mode, questionCount } = body;

  if (!subject || !chapter) {
    return new Response('Missing subject or chapter', { status: 400 });
  }

  const count = Math.min(questionCount || 10, 30);

  // Try to get questions from the question_bank first
  const { data: dbQuestions } = await supabase
    .from('question_bank')
    .select(`
      id, question_text, answer_key, explanation, difficulty, marks,
      question_options (id, option_key, option_text, is_correct, display_order)
    `)
    .eq('is_active', true)
    .limit(count);

  let questions: QuizQuestion[] = [];

  if (dbQuestions && dbQuestions.length > 0) {
    questions = (dbQuestions as unknown as Array<{
      id: string;
      question_text: string;
      answer_key: string;
      explanation: string;
      difficulty: string;
      marks: number;
      question_options: Array<{ option_key: string; option_text: string; is_correct: boolean; display_order: number }>;
    }>).map((q) => ({
      id: q.id,
      question: q.question_text,
      options: q.question_options
        .sort((a, b) => a.display_order - b.display_order)
        .map((o) => ({ key: o.option_key, text: o.option_text })),
      correctKey: q.question_options.find((o) => o.is_correct)?.option_key ?? q.answer_key ?? 'a',
      explanation: q.explanation ?? '',
      difficulty: (q.difficulty ?? 'medium') as QuizQuestion['difficulty'],
      marks: q.marks ?? 1
    }));
  }

  // If not enough questions in DB, generate from RAG knowledge
  if (questions.length < count) {
    const generated = generateQuestionsFromKnowledge(
      userClass,
      stream ?? null,
      subject,
      chapter,
      count - questions.length,
      mode
    );
    questions = [...questions, ...generated];
  }

  // Record study session
  try {
    await supabase.from('study_sessions').insert([{
      user_id: user.id,
      mode: mode === 'mock_exam' ? 'mock_test' : 'practice',
      metadata: { subject, chapter, questionCount: questions.length }
    }]);
  } catch {}

  const timeLimit = mode === 'quick' ? count * 60 : mode === 'chapter_test' ? count * 90 : count * 120;

  return Response.json({
    questions,
    timeLimit,
    mode,
    subject,
    chapter,
    totalMarks: questions.reduce((s, q) => s + q.marks, 0)
  });
}

function generateQuestionsFromKnowledge(
  userClass: 'SEE' | 'Plus2',
  stream: string | null,
  subject: string,
  chapter: string,
  count: number,
  mode: string
): QuizQuestion[] {
  const knowledge = getChapterKnowledge({ userClass, stream, subject, chapter });
  const questions: QuizQuestion[] = [];

  // Generate from past questions
  for (const pq of knowledge.pastQuestions) {
    if (questions.length >= count) break;
    questions.push(convertToMCQ(pq.question, pq.answer, pq.explanation, subject, chapter));
  }

  // Generate definition questions
  for (const def of knowledge.definitions) {
    if (questions.length >= count) break;
    const [term, meaning] = def.split(':').map(s => s.trim());
    if (term && meaning) {
      questions.push({
        id: `gen-${questions.length}-${Date.now()}`,
        question: `What is the correct definition of "${term}"?`,
        options: [
          { key: 'a', text: meaning },
          { key: 'b', text: `${term} is unrelated to ${chapter}.` },
          { key: 'c', text: `${term} means the opposite of ${meaning.split(' ').slice(0, 3).join(' ')}.` },
          { key: 'd', text: 'None of the above.' }
        ],
        correctKey: 'a',
        explanation: def,
        difficulty: 'easy',
        marks: 1
      });
    }
  }

  // Generate formula questions
  for (const formula of knowledge.formulas) {
    if (questions.length >= count) break;
    questions.push({
      id: `gen-${questions.length}-${Date.now()}`,
      question: `Which formula is correct for ${chapter}?`,
      options: [
        { key: 'a', text: formula },
        { key: 'b', text: formula.replace(/=/g, '≠') },
        { key: 'c', text: `${formula.split('=')[0]} = 0` },
        { key: 'd', text: 'Formula does not exist for this topic.' }
      ],
      correctKey: 'a',
      explanation: `The correct formula is: ${formula}`,
      difficulty: 'medium',
      marks: mode === 'mock_exam' ? 2 : 1
    });
  }

  return questions.slice(0, count);
}

function convertToMCQ(question: string, answer: string, explanation: string, subject: string, chapter: string): QuizQuestion {
  const words = answer.split(' ');
  const wrongA = words.length > 3
    ? words.slice(0, Math.floor(words.length / 2)).join(' ') + ' (incomplete).'
    : `This is unrelated to ${chapter}.`;

  return {
    id: `gen-mcq-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    question,
    options: [
      { key: 'a', text: answer },
      { key: 'b', text: wrongA },
      { key: 'c', text: `${subject} does not cover this topic.` },
      { key: 'd', text: 'None of the above is correct.' }
    ],
    correctKey: 'a',
    explanation,
    difficulty: 'medium',
    marks: 1
  };
}
