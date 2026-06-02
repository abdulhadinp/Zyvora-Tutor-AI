import type { SupabaseClient } from '@supabase/supabase-js';

export interface WeakArea {
  subject: string;
  chapter: string;
  masteryScore: number;
  questionsAttempted: number;
  questionsCorrect: number;
  accuracy: number;
  lastStudied: string | null;
  recommendation: string;
  priority: 'critical' | 'needs_work' | 'improving';
}

export interface StudentAnalytics {
  weakAreas: WeakArea[];
  strongAreas: WeakArea[];
  overallAccuracy: number;
  totalStudyTime: number;
  streakDays: number;
  topicsToReview: string[];
}

interface ProgressRow {
  subject: string;
  chapter: string;
  mastery_score: number;
  questions_asked: number;
  questions_correct: number;
  questions_wrong: number;
  streak_count: number;
  last_studied_at: string | null;
}

export async function getStudentAnalytics(supabase: SupabaseClient, userId: string): Promise<StudentAnalytics> {
  const { data: progressData } = await supabase
    .from('progress')
    .select('subject, chapter, mastery_score, questions_asked, questions_correct, questions_wrong, streak_count, last_studied_at')
    .eq('user_id', userId)
    .order('mastery_score', { ascending: true });

  const rows = (progressData ?? []) as unknown as ProgressRow[];

  const areas: WeakArea[] = rows.map((row) => {
    const attempted = row.questions_asked || 0;
    const correct = row.questions_correct || 0;
    const accuracy = attempted > 0 ? (correct / attempted) * 100 : 0;
    const mastery = row.mastery_score || 0;

    let priority: WeakArea['priority'] = 'improving';
    if (accuracy < 40 || mastery < 30) priority = 'critical';
    else if (accuracy < 65 || mastery < 60) priority = 'needs_work';

    return {
      subject: row.subject,
      chapter: row.chapter,
      masteryScore: mastery,
      questionsAttempted: attempted,
      questionsCorrect: correct,
      accuracy: Math.round(accuracy),
      lastStudied: row.last_studied_at,
      recommendation: generateRecommendation(row.chapter, accuracy, mastery),
      priority
    };
  });

  const weakAreas = areas
    .filter((a) => a.priority === 'critical' || a.priority === 'needs_work')
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, 10);

  const strongAreas = areas
    .filter((a) => a.priority === 'improving' && a.accuracy >= 70)
    .sort((a, b) => b.accuracy - a.accuracy)
    .slice(0, 5);

  const totalAttempted = areas.reduce((s, a) => s + a.questionsAttempted, 0);
  const totalCorrect = areas.reduce((s, a) => s + a.questionsCorrect, 0);
  const overallAccuracy = totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0;

  const { data: sessions } = await supabase
    .from('study_sessions')
    .select('duration_seconds')
    .eq('user_id', userId);

  const totalStudyTime = ((sessions ?? []) as { duration_seconds: number | null }[])
    .reduce((s, row) => s + (row.duration_seconds ?? 0), 0);

  const streakDays = calculateStreak(rows);

  const topicsToReview = weakAreas
    .filter((a) => {
      if (!a.lastStudied) return true;
      const daysSince = (Date.now() - new Date(a.lastStudied).getTime()) / (1000 * 60 * 60 * 24);
      return daysSince > 3;
    })
    .map((a) => `${a.subject} - ${a.chapter}`)
    .slice(0, 5);

  return {
    weakAreas,
    strongAreas,
    overallAccuracy,
    totalStudyTime,
    streakDays,
    topicsToReview
  };
}

function generateRecommendation(chapter: string, accuracy: number, mastery: number): string {
  if (accuracy < 30) {
    return `${chapter} needs immediate attention. Start with basic definitions and simple examples before attempting questions.`;
  }
  if (accuracy < 50) {
    return `Review the core concepts of ${chapter}. Focus on understanding "why" before "how". Try 5 easy questions daily.`;
  }
  if (accuracy < 70) {
    return `${chapter} is improving. Practice medium-difficulty questions and review your mistakes from past attempts.`;
  }
  if (mastery < 80) {
    return `Good progress on ${chapter}. Challenge yourself with past exam questions to build mastery.`;
  }
  return `${chapter} is strong. Quick revision every week is enough to maintain mastery.`;
}

function calculateStreak(rows: ProgressRow[]): number {
  const studiedDates = new Set<string>();
  for (const row of rows) {
    if (row.last_studied_at) {
      studiedDates.add(row.last_studied_at.slice(0, 10));
    }
  }

  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const key = date.toISOString().slice(0, 10);
    if (studiedDates.has(key)) {
      streak++;
    } else if (i > 0) {
      break;
    }
  }
  return streak;
}
