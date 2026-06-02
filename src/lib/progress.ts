import type { SupabaseClient } from '@supabase/supabase-js';
import type { ProgressRecord } from '@/types';

type ProgressRow = {
  id: string;
  user_id: string;
  subject: string;
  chapter: string;
  questions_asked: number | null;
  last_studied_at: string | null;
};

type ConversationProgressRow = {
  id: string;
  subject: string;
  chapter: string;
  message_count: number | null;
  updated_at: string | null;
};

const PROGRESS_COLUMNS = ['id', 'user_id', 'subject', 'chapter', 'questions_asked', 'last_studied_at'].join(',');
const CONVERSATION_COLUMNS = ['id', 'subject', 'chapter', 'message_count', 'updated_at'].join(',');

function isMissingTableError(message: string) {
  return (
    message.includes("Could not find the table 'public.progress'") ||
    message.includes("Could not find the table 'public.conversations'") ||
    message.includes('schema cache')
  );
}

export async function fetchProgressRecords(supabase: SupabaseClient, userId: string): Promise<ProgressRecord[]> {
  const { data, error } = await supabase
    .from('progress')
    .select(PROGRESS_COLUMNS)
    .eq('user_id', userId)
    .order('last_studied_at', { ascending: false, nullsFirst: false });

  if (!error) {
    return ((data ?? []) as unknown as ProgressRow[]).map((row) => row as unknown as ProgressRecord);
  }

  if (!isMissingTableError(error.message)) {
    throw error;
  }

  const { data: conversations, error: conversationError } = await supabase
    .from('conversations')
    .select(CONVERSATION_COLUMNS)
    .eq('user_id', userId)
    .order('updated_at', { ascending: false });

  if (conversationError) {
    if (isMissingTableError(conversationError.message)) {
      return [];
    }

    throw conversationError;
  }

  const grouped = new Map<string, ProgressRecord>();

  for (const row of (conversations ?? []) as unknown as ConversationProgressRow[]) {
    const key = `${row.subject}::${row.chapter}`;
    const existing = grouped.get(key);
    const nextQuestions = row.message_count ?? 1;

    if (existing) {
      existing.questions_asked += nextQuestions;
      if (!existing.last_studied_at || (row.updated_at && row.updated_at > existing.last_studied_at)) {
        existing.last_studied_at = row.updated_at ?? existing.last_studied_at;
      }
    } else {
      grouped.set(key, {
        id: row.id,
        user_id: userId,
        subject: row.subject,
        chapter: row.chapter,
        questions_asked: nextQuestions,
        last_studied_at: row.updated_at ?? new Date().toISOString()
      });
    }
  }

  return Array.from(grouped.values());
}
