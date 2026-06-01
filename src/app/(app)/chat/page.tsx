import { notFound } from 'next/navigation';
import { ChatWorkspace } from '@/components/chat/ChatWorkspace';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { UserProfile } from '@/types';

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

  const { data: profileData } = await supabase.from('profiles').select('*').eq('id', user.id).single();
  const profile = profileData as UserProfile;

  if (profile.class === 'Plus2' && !profile.stream) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-slate-600">
        कृपया पहिले onboarding पूरा गर्नुहोस्।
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