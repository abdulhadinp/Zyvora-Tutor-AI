import { notFound } from 'next/navigation';
import { ChatWorkspace } from '@/components/chat/ChatWorkspace';
import { PROFILE_BASE_COLUMNS, mapProfileRowToUserProfile, type ProfileBaseRow } from '@/lib/profile';
import { createSupabaseServerClient } from '@/lib/supabase/server';

interface ChatPageProps {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

export default async function ChatPage({ searchParams }: ChatPageProps) {
  const params = (await searchParams) ?? {};
  const supabase = createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    notFound();
  }

  const { data: profileData } = await supabase.from('profiles').select(PROFILE_BASE_COLUMNS).eq('id', user.id).single();
  const profile = mapProfileRowToUserProfile(profileData as ProfileBaseRow | null, user.id, user.user_metadata as Record<string, unknown>);

  if (!profile) {
    notFound();
  }

  if (profile.class === 'Plus2' && !profile.stream) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-slate-600">
        Please complete onboarding first to select your faculty.
      </div>
    );
  }

  return (
    <ChatWorkspace
      profile={profile}
      initialSubject={typeof params.subject === 'string' ? params.subject : undefined}
      initialChapter={typeof params.chapter === 'string' ? params.chapter : undefined}
      initialConversationId={typeof params.conversationId === 'string' ? params.conversationId : undefined}
    />
  );
}