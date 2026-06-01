'use client';

import { useMemo, useState } from 'react';
import { ChatInterface } from '@/components/chat/ChatInterface';
import { SubjectChapterSelector } from '@/components/chat/SubjectChapterSelector';
import { getChapters, getDefaultSubject } from '@/data/curriculum';
import type { UserProfile } from '@/types';

interface ChatWorkspaceProps {
  profile: UserProfile;
  initialSubject?: string;
  initialChapter?: string;
  initialConversationId?: string;
}

export function ChatWorkspace({ profile, initialSubject, initialChapter, initialConversationId }: ChatWorkspaceProps) {
  const defaultSubject = useMemo(() => initialSubject ?? getDefaultSubject(profile.class, profile.stream), [initialSubject, profile.class, profile.stream]);
  const defaultChapter = useMemo(
    () => initialChapter ?? getChapters(profile.class, defaultSubject, profile.stream)[0] ?? '',
    [defaultSubject, initialChapter, profile.class, profile.stream]
  );
  const [conversationId, setConversationId] = useState(initialConversationId ?? crypto.randomUUID());
  const [subject, setSubject] = useState(defaultSubject);
  const [chapter, setChapter] = useState(defaultChapter);

  const handleStart = (nextSubject: string, nextChapter: string) => {
    setSubject(nextSubject);
    setChapter(nextChapter);
    setConversationId(crypto.randomUUID());
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
      <SubjectChapterSelector userClass={profile.class} stream={profile.stream} onStart={handleStart} />
      <ChatInterface
        key={conversationId}
        conversationId={conversationId}
        subject={subject}
        chapter={chapter}
        studentClass={profile.class}
        studentName={profile.full_name}
      />
    </div>
  );
}