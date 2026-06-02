'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChatHistory } from '@/components/chat/ChatHistory';
import { ChatInterface } from '@/components/chat/ChatInterface';
import { SubjectChapterSelector } from '@/components/chat/SubjectChapterSelector';
import { getChapters, getDefaultSubject } from '@/data/curriculum';
import type { TokenUsage } from '@/lib/tokens';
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
  const [historyRefreshKey, setHistoryRefreshKey] = useState(0);
  const [tokenUsage, setTokenUsage] = useState<TokenUsage | null>(null);

  const fetchTokenUsage = useCallback(async () => {
    try {
      const res = await fetch('/api/tokens');
      if (res.ok) {
        const data = await res.json() as TokenUsage;
        setTokenUsage(data);
      }
    } catch {}
  }, []);

  useEffect(() => {
    void fetchTokenUsage();
  }, [fetchTokenUsage]);

  const handleStart = (nextSubject: string, nextChapter: string) => {
    setSubject(nextSubject);
    setChapter(nextChapter);
    setConversationId(crypto.randomUUID());
  };

  const handleSelectConversation = (id: string, convSubject: string, convChapter: string) => {
    setConversationId(id);
    setSubject(convSubject);
    setChapter(convChapter);
  };

  const handleNewChat = () => {
    setConversationId(crypto.randomUUID());
  };

  const handleMessageSent = useCallback(() => {
    setHistoryRefreshKey((k) => k + 1);
    void fetchTokenUsage();
  }, [fetchTokenUsage]);

  return (
    <div className="grid gap-6 xl:grid-cols-[280px_minmax(0,1fr)]">
      <div className="space-y-4">
        <SubjectChapterSelector userClass={profile.class} stream={profile.stream} onStart={handleStart} />
        <div className="h-[400px] overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <ChatHistory
            activeConversationId={conversationId}
            onSelect={handleSelectConversation}
            onNewChat={handleNewChat}
            refreshKey={historyRefreshKey}
          />
        </div>
      </div>
      <ChatInterface
        key={conversationId}
        conversationId={conversationId}
        subject={subject}
        chapter={chapter}
        studentClass={profile.class}
        studentName={profile.full_name}
        language={profile.chat_language}
        tokenUsage={tokenUsage}
        onTokenRefresh={fetchTokenUsage}
        onMessageSent={handleMessageSent}
      />
    </div>
  );
}
