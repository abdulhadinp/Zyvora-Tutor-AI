import type { ChatLanguage, UserClass, UserProfile, UserRole, UserStream } from '@/types';

export const PROFILE_BASE_COLUMNS = [
  'id',
  'full_name',
  'class',
  'school_name',
  'role',
  'is_premium',
  'questions_used_today',
  'questions_reset_date',
  'created_at',
  'updated_at'
].join(',');

export type ProfileBaseRow = {
  id: string;
  full_name: string | null;
  class: string | null;
  school_name: string | null;
  role: string | null;
  is_premium: boolean | null;
  questions_used_today: number | null;
  questions_reset_date: string | null;
  created_at: string | null;
  updated_at: string | null;
  stream?: string | null;
  onboarding_completed?: boolean | null;
};

function toUserClass(value: unknown): UserClass | null {
  if (value === 'SEE' || value === 'Plus2') {
    return value;
  }
  return null;
}

function toUserStream(value: unknown): UserStream {
  if (value === 'Science' || value === 'Management' || value === 'Humanities') {
    return value;
  }
  return null;
}

function toUserRole(value: unknown): UserRole {
  return value === 'admin' ? 'admin' : 'student';
}

export function mapProfileRowToUserProfile(
  row: ProfileBaseRow | null,
  userId: string,
  userMetadata: Record<string, unknown> | null | undefined
): UserProfile | null {
  if (!row) {
    return null;
  }

  const metadata = userMetadata ?? {};
  const userClass =
    toUserClass(metadata.user_class) ??
    toUserClass(metadata.class) ??
    toUserClass(row.class) ??
    'SEE';
  const stream = toUserStream(metadata.stream) ?? toUserStream(row.stream);
  const inferredCompleted = userClass === 'SEE' ? Boolean(row.full_name) : Boolean(row.full_name && stream);
  const onboardingCompleted =
    typeof row.onboarding_completed === 'boolean'
      ? row.onboarding_completed
      : typeof metadata.onboarding_completed === 'boolean'
        ? metadata.onboarding_completed
        : inferredCompleted;

  const validLangs: ChatLanguage[] = ['english', 'nepali', 'english_nepali', 'english_nepali_devanagari'];
  const rawLang = (metadata.chat_language as string) ?? 'english';
  const chatLanguage: ChatLanguage = validLangs.includes(rawLang as ChatLanguage) ? (rawLang as ChatLanguage) : 'english';

  return {
    id: row.id ?? userId,
    full_name: row.full_name ?? '',
    class: userClass,
    stream,
    school_name: row.school_name ?? null,
    role: toUserRole(row.role),
    is_premium: Boolean(row.is_premium),
    questions_used_today: row.questions_used_today ?? 0,
    questions_reset_date: row.questions_reset_date ?? new Date().toISOString().slice(0, 10),
    onboarding_completed: onboardingCompleted,
    chat_language: chatLanguage,
    created_at: row.created_at ?? new Date().toISOString(),
    updated_at: row.updated_at ?? new Date().toISOString()
  };
}
