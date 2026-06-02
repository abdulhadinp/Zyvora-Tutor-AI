import type { SupabaseClient } from '@supabase/supabase-js';

export interface ReviewItem {
  subject: string;
  chapter: string;
  dueDate: string;
  daysSinceStudied: number;
  masteryScore: number;
  interval: number;
  priority: 'overdue' | 'due_today' | 'upcoming';
}

interface ProgressRow {
  subject: string;
  chapter: string;
  mastery_score: number;
  streak_count: number;
  last_studied_at: string | null;
  next_review_at: string | null;
}

export async function getReviewSchedule(supabase: SupabaseClient, userId: string): Promise<ReviewItem[]> {
  const { data } = await supabase
    .from('progress')
    .select('subject, chapter, mastery_score, streak_count, last_studied_at, next_review_at')
    .eq('user_id', userId)
    .order('next_review_at', { ascending: true, nullsFirst: true });

  const rows = (data ?? []) as unknown as ProgressRow[];
  const now = new Date();
  const today = now.toISOString().slice(0, 10);

  return rows.map((row) => {
    const lastStudied = row.last_studied_at ? new Date(row.last_studied_at) : null;
    const daysSince = lastStudied ? Math.floor((now.getTime() - lastStudied.getTime()) / (1000 * 60 * 60 * 24)) : 999;
    const interval = calculateInterval(row.mastery_score, row.streak_count);
    const dueDate = row.next_review_at ?? (lastStudied
      ? new Date(lastStudied.getTime() + interval * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
      : today);

    let priority: ReviewItem['priority'] = 'upcoming';
    if (dueDate < today) priority = 'overdue';
    else if (dueDate === today) priority = 'due_today';

    return {
      subject: row.subject,
      chapter: row.chapter,
      dueDate,
      daysSinceStudied: daysSince,
      masteryScore: row.mastery_score ?? 0,
      interval,
      priority
    };
  }).sort((a, b) => {
    const priorityOrder = { overdue: 0, due_today: 1, upcoming: 2 };
    return priorityOrder[a.priority] - priorityOrder[b.priority] || a.dueDate.localeCompare(b.dueDate);
  });
}

export function calculateInterval(mastery: number, streak: number): number {
  // SM-2 inspired intervals based on mastery score
  if (mastery < 20) return 1;
  if (mastery < 40) return 2;
  if (mastery < 60) return Math.min(3 + streak, 7);
  if (mastery < 80) return Math.min(7 + streak * 2, 14);
  return Math.min(14 + streak * 3, 30);
}

export function calculateNextReview(mastery: number, streak: number, wasCorrect: boolean): string {
  const baseInterval = calculateInterval(mastery, streak);
  const multiplier = wasCorrect ? 1 : 0.5;
  const days = Math.max(1, Math.round(baseInterval * multiplier));
  const next = new Date();
  next.setDate(next.getDate() + days);
  return next.toISOString();
}

export async function updateReviewSchedule(
  supabase: SupabaseClient,
  userId: string,
  subject: string,
  chapter: string,
  wasCorrect: boolean
): Promise<void> {
  const { data: existing } = await supabase
    .from('progress')
    .select('id, mastery_score, streak_count')
    .eq('user_id', userId)
    .eq('subject', subject)
    .eq('chapter', chapter)
    .single();

  if (!existing) return;

  const row = existing as { id: string; mastery_score: number; streak_count: number };
  const newStreak = wasCorrect ? row.streak_count + 1 : 0;
  const nextReview = calculateNextReview(row.mastery_score, newStreak, wasCorrect);

  await supabase.from('progress').update({
    streak_count: newStreak,
    next_review_at: nextReview,
    last_studied_at: new Date().toISOString()
  }).eq('id', row.id);
}
