import { streamText } from 'ai';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getChatModel } from '@/lib/ai/provider';
import { rateLimit, rateLimitResponse } from '@/lib/security/rateLimit';
import { getTopicFrequency, getPastQuestions } from '@/data/pastQuestions';

export async function POST(req: Request) {
  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return new Response('Unauthorized', { status: 401 });
  }

  const { allowed } = rateLimit(`predict:${user.id}`, 5);
  if (!allowed) return rateLimitResponse();

  const body = await req.json() as { userClass: 'SEE' | 'Plus2'; subject: string };
  const { userClass, subject } = body;

  if (!subject) {
    return new Response('Missing subject', { status: 400 });
  }

  const frequency = getTopicFrequency(userClass, subject);
  const recentQuestions = getPastQuestions({ userClass, subject })
    .sort((a, b) => b.examYear - a.examYear)
    .slice(0, 20);

  const currentYear = new Date().getFullYear();
  const predictionYear = currentYear + 1;

  const topicSummary = frequency.slice(0, 15).map(t =>
    `- ${t.topic} (${t.chapter}): appeared ${t.count} times, last in ${t.lastYear}, years: ${t.years.join(', ')}`
  ).join('\n');

  const recentQSummary = recentQuestions.slice(0, 10).map(q =>
    `- [${q.examYear}] ${q.topic}: "${q.question}" (${q.marks} marks, ${q.type})`
  ).join('\n');

  const systemPrompt = `You are an expert NEB exam analyst for Nepal's ${userClass === 'SEE' ? 'SEE (Secondary Education Examination)' : 'Grade 11/12 NEB'} board exams.

Your task: Analyze past question patterns and predict likely questions for the upcoming ${predictionYear} exam in ${subject}.

TOPIC FREQUENCY DATA (how often each topic appeared in past exams):
${topicSummary}

RECENT QUESTIONS (most recent past exam questions):
${recentQSummary}

Based on this data, generate exactly 10 predicted questions for the ${predictionYear} exam.

RULES:
1. Prioritize topics with high frequency that appeared recently
2. Include topics that follow a rotation pattern (appeared every 2-3 years)
3. Consider topics that haven't appeared recently but are due for repetition
4. Mix question types: short answer, long answer, and numerical
5. Assign confidence scores (0-100%) based on historical pattern strength

OUTPUT FORMAT (JSON array, no markdown):
[
  {
    "question": "the predicted question text",
    "topic": "topic name",
    "chapter": "chapter name",
    "confidence": 85,
    "reasoning": "brief explanation of why this is predicted",
    "marks": 4,
    "type": "long"
  }
]

Return ONLY the JSON array, no other text.`;

  if (!process.env.NVIDIA_NIM_API_KEY) {
    const fallbackPredictions = generateFallbackPredictions(frequency, recentQuestions, predictionYear);
    return Response.json({ predictions: fallbackPredictions, predictionYear, method: 'pattern' });
  }

  try {
    const result = streamText({
      model: getChatModel(),
      system: systemPrompt,
      messages: [{ role: 'user', content: `Generate predictions for ${subject} ${userClass} exam ${predictionYear}.` }],
      maxOutputTokens: 1500
    });

    let fullText = '';
    for await (const chunk of result.textStream) {
      fullText += chunk;
    }

    let predictions;
    try {
      const jsonMatch = fullText.match(/\[[\s\S]*\]/);
      predictions = jsonMatch ? JSON.parse(jsonMatch[0]) : [];
    } catch {
      predictions = generateFallbackPredictions(frequency, recentQuestions, predictionYear);
    }

    return Response.json({ predictions, predictionYear, method: 'ai' });
  } catch {
    const fallbackPredictions = generateFallbackPredictions(frequency, recentQuestions, predictionYear);
    return Response.json({ predictions: fallbackPredictions, predictionYear, method: 'pattern' });
  }
}

function generateFallbackPredictions(
  frequency: { topic: string; chapter: string; count: number; years: number[]; lastYear: number }[],
  recentQuestions: { topic: string; chapter: string; question: string; marks: number; type: string; examYear: number }[],
  predictionYear: number
) {
  const currentYear = new Date().getFullYear();
  const predictions = [];

  for (const topic of frequency.slice(0, 10)) {
    const yearsSinceLastAppearance = currentYear - topic.lastYear;
    let confidence = Math.min(95, topic.count * 15 + (yearsSinceLastAppearance > 1 ? 10 : 0));
    if (yearsSinceLastAppearance > 3) confidence += 15;

    const relatedQ = recentQuestions.find(q => q.topic === topic.topic);

    predictions.push({
      question: relatedQ?.question ?? `Question on ${topic.topic} from ${topic.chapter}`,
      topic: topic.topic,
      chapter: topic.chapter,
      confidence: Math.min(95, confidence),
      reasoning: `Appeared ${topic.count} times in past exams (years: ${topic.years.join(', ')}). ${yearsSinceLastAppearance > 2 ? 'Due for repetition.' : 'High frequency topic.'}`,
      marks: relatedQ?.marks ?? 4,
      type: relatedQ?.type ?? 'long'
    });
  }

  return predictions.sort((a, b) => b.confidence - a.confidence);
}
