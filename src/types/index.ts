export type UserClass = 'SEE' | 'Plus2';
export type UserStream = 'Science' | 'Management' | 'Humanities' | null;
export type UserRole = 'student' | 'admin';

export interface UserProfile {
  id: string;
  full_name: string;
  class: UserClass;
  stream: UserStream;
  school_name: string | null;
  role: UserRole;
  is_premium: boolean;
  questions_used_today: number;
  questions_reset_date: string;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface Conversation {
  id: string;
  user_id: string;
  subject: string;
  chapter: string;
  title: string | null;
  message_count: number;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

export interface ProgressRecord {
  id: string;
  user_id: string;
  subject: string;
  chapter: string;
  questions_asked: number;
  last_studied_at: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface CurriculumSubject {
  chapters: string[];
}

export interface CurriculumStreamMap {
  [stream: string]: Record<string, CurriculumSubject>;
}