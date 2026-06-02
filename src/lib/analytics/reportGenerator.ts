import type { SupabaseClient } from '@supabase/supabase-js';
import type { StudentAnalytics } from './weakAreas';
import { getStudentAnalytics } from './weakAreas';

export interface StudyReport {
  generatedAt: string;
  period: 'weekly' | 'monthly';
  summary: ReportSummary;
  subjectBreakdown: SubjectReport[];
  recommendations: string[];
  studyPlan: DailyPlan[];
}

interface ReportSummary {
  totalQuestions: number;
  correctAnswers: number;
  accuracy: number;
  tokensUsed: number;
  studyMinutes: number;
  chaptersStudied: number;
  quizzesCompleted: number;
  improvement: number;
}

interface SubjectReport {
  subject: string;
  chaptersStudied: number;
  totalChapters: number;
  accuracy: number;
  weakChapters: string[];
  strongChapters: string[];
}

interface DailyPlan {
  day: string;
  subject: string;
  chapter: string;
  activity: 'revision' | 'practice' | 'quiz' | 'new_topic';
  estimatedMinutes: number;
}

interface ProgressRow {
  subject: string;
  chapter: string;
  questions_asked: number;
  questions_correct: number;
  questions_wrong: number;
  mastery_score: number;
  last_studied_at: string | null;
}

interface SessionRow {
  duration_seconds: number | null;
  mode: string;
  started_at: string;
}

export async function generateWeeklyReport(
  supabase: SupabaseClient,
  userId: string,
  ...[]: [userClass: 'SEE' | 'Plus2', stream?: string | null]
): Promise<StudyReport> {
  const analytics = await getStudentAnalytics(supabase, userId);

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const weekAgoStr = weekAgo.toISOString();

  const { data: recentProgress } = await supabase
    .from('progress')
    .select('subject, chapter, questions_asked, questions_correct, questions_wrong, mastery_score, last_studied_at')
    .eq('user_id', userId)
    .gte('last_studied_at', weekAgoStr);

  const rows = (recentProgress ?? []) as unknown as ProgressRow[];

  const { data: sessions } = await supabase
    .from('study_sessions')
    .select('duration_seconds, mode, started_at')
    .eq('user_id', userId)
    .gte('started_at', weekAgoStr);

  const sessionRows = (sessions ?? []) as unknown as SessionRow[];

  const { data: usageData } = await supabase
    .from('usage_ledger')
    .select('tokens_used')
    .eq('user_id', userId)
    .gte('created_at', weekAgoStr);

  const tokensUsed = ((usageData ?? []) as { tokens_used: number | null }[])
    .reduce((s, r) => s + (r.tokens_used ?? 0), 0);

  const totalQuestions = rows.reduce((s, r) => s + r.questions_asked, 0);
  const correctAnswers = rows.reduce((s, r) => s + r.questions_correct, 0);
  const accuracy = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;
  const studyMinutes = Math.round(sessionRows.reduce((s, r) => s + (r.duration_seconds ?? 0), 0) / 60);
  const quizzesCompleted = sessionRows.filter((s) => s.mode === 'mock_test' || s.mode === 'practice').length;

  const subjectBreakdown = buildSubjectBreakdown(rows, analytics);
  const recommendations = buildRecommendations(analytics, rows);
  const studyPlan = buildStudyPlan(analytics, subjectBreakdown);

  return {
    generatedAt: new Date().toISOString(),
    period: 'weekly',
    summary: {
      totalQuestions,
      correctAnswers,
      accuracy,
      tokensUsed,
      studyMinutes,
      chaptersStudied: rows.length,
      quizzesCompleted,
      improvement: calculateImprovement(rows)
    },
    subjectBreakdown,
    recommendations,
    studyPlan
  };
}

function buildSubjectBreakdown(rows: ProgressRow[], analytics: StudentAnalytics): SubjectReport[] {
  const bySubject = new Map<string, ProgressRow[]>();
  for (const row of rows) {
    const list = bySubject.get(row.subject) ?? [];
    list.push(row);
    bySubject.set(row.subject, list);
  }

  return Array.from(bySubject.entries()).map(([subject, subjectRows]) => {
    const totalCorrect = subjectRows.reduce((s, r) => s + r.questions_correct, 0);
    const totalAsked = subjectRows.reduce((s, r) => s + r.questions_asked, 0);
    const accuracy = totalAsked > 0 ? Math.round((totalCorrect / totalAsked) * 100) : 0;

    const weak = analytics.weakAreas.filter((a) => a.subject === subject).map((a) => a.chapter);
    const strong = analytics.strongAreas.filter((a) => a.subject === subject).map((a) => a.chapter);

    return {
      subject,
      chaptersStudied: subjectRows.length,
      totalChapters: subjectRows.length,
      accuracy,
      weakChapters: weak.slice(0, 3),
      strongChapters: strong.slice(0, 3)
    };
  });
}

function buildRecommendations(analytics: StudentAnalytics, rows: ProgressRow[]): string[] {
  const recs: string[] = [];

  if (analytics.weakAreas.length > 0) {
    const worst = analytics.weakAreas[0];
    recs.push(`Priority: Focus on ${worst.chapter} (${worst.subject}) — currently at ${worst.accuracy}% accuracy.`);
  }

  if (analytics.overallAccuracy < 50) {
    recs.push('Your overall accuracy is below 50%. Spend more time on concept review before attempting questions.');
  } else if (analytics.overallAccuracy < 70) {
    recs.push('Good progress! To break 70% accuracy, practice past exam questions on your weak areas.');
  } else {
    recs.push('Excellent accuracy! Focus on maintaining your streak and tackling advanced problems.');
  }

  const unstudied = analytics.topicsToReview;
  if (unstudied.length > 0) {
    recs.push(`${unstudied.length} topic(s) need revision. Spaced repetition suggests reviewing these today.`);
  }

  if (rows.length < 3) {
    recs.push('Try to study at least 3 different chapters this week for balanced progress.');
  }

  recs.push('Use quiz mode to test yourself before exams. It builds confidence and reveals hidden gaps.');

  return recs;
}

function buildStudyPlan(analytics: StudentAnalytics, subjectBreakdown: SubjectReport[]): DailyPlan[] {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const plan: DailyPlan[] = [];

  const weakTopics = analytics.weakAreas.slice(0, 4);
  const reviewTopics = analytics.topicsToReview.slice(0, 3).map((t) => {
    const [subject, chapter] = t.split(' - ');
    return { subject: subject ?? '', chapter: chapter ?? '' };
  });

  for (let i = 0; i < 7; i++) {
    if (i < weakTopics.length) {
      plan.push({
        day: days[i],
        subject: weakTopics[i].subject,
        chapter: weakTopics[i].chapter,
        activity: i % 2 === 0 ? 'practice' : 'revision',
        estimatedMinutes: 30
      });
    } else if (i - weakTopics.length < reviewTopics.length) {
      const topic = reviewTopics[i - weakTopics.length];
      plan.push({
        day: days[i],
        subject: topic.subject,
        chapter: topic.chapter,
        activity: 'revision',
        estimatedMinutes: 20
      });
    } else {
      const randomSubject = subjectBreakdown[i % Math.max(subjectBreakdown.length, 1)];
      plan.push({
        day: days[i],
        subject: randomSubject?.subject ?? 'General',
        chapter: randomSubject?.weakChapters[0] ?? 'Review',
        activity: i === 6 ? 'quiz' : 'new_topic',
        estimatedMinutes: i === 6 ? 45 : 25
      });
    }
  }

  return plan;
}

function calculateImprovement(rows: ProgressRow[]): number {
  if (rows.length < 2) return 0;
  const sorted = [...rows].sort((a, b) => (a.last_studied_at ?? '').localeCompare(b.last_studied_at ?? ''));
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  return Math.round((last.mastery_score ?? 0) - (first.mastery_score ?? 0));
}
