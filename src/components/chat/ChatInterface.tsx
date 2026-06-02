'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DefaultChatTransport } from 'ai';
import { useChat } from '@ai-sdk/react';
import { Lock, MessageSquareMore } from 'lucide-react';
import { ChatInput } from '@/components/chat/ChatInput';
import { MessageBubble } from '@/components/chat/MessageBubble';
import { Card } from '@/components/ui/Card';
import { formatTokenCount, isUnlimited, type TokenUsage } from '@/lib/tokens';

interface ChatInterfaceProps {
  conversationId: string;
  subject: string;
  chapter: string;
  studentClass: string;
  studentName: string;
  language?: string;
  tokenUsage: TokenUsage | null;
  onTokenRefresh: () => void;
  onMessageSent?: () => void;
}

export function ChatInterface({ conversationId, subject, chapter, studentClass, studentName, language, tokenUsage, onTokenRefresh, onMessageSent }: ChatInterfaceProps) {
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [input, setInput] = useState('');
  const [localTokenEstimate, setLocalTokenEstimate] = useState(0);
  const [userScrolled, setUserScrolled] = useState(false);

  const isLocked = tokenUsage?.isLocked ?? false;

  const transport = useMemo(
    () => new DefaultChatTransport({ api: '/api/chat' }),
    []
  );
  const { messages, sendMessage, status, error } = useChat({ transport });

  // Refresh token count + chat history after each AI response completes
  useEffect(() => {
    if (status === 'ready' && messages.length > 0) {
      const timer = setTimeout(() => {
        onTokenRefresh();
        onMessageSent?.();
      }, 1000);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, messages.length]);

  // Estimate tokens for current session only (for real-time streaming display)
  useEffect(() => {
    let total = 0;
    for (const msg of messages) {
      const text = msg.parts?.map((p) => ('text' in p ? p.text : '')).join('') ?? '';
      total += Math.ceil(text.length / 4);
    }
    setLocalTokenEstimate(total);
  }, [messages]);

  // Auto-scroll: stay at bottom unless user scrolled up
  useEffect(() => {
    if (!userScrolled) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, userScrolled]);

  const handleScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const { scrollTop, scrollHeight, clientHeight } = container;
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 60;
    setUserScrolled(!isAtBottom);
  }, []);

  // When streaming starts, snap back to bottom
  useEffect(() => {
    if (status === 'streaming') {
      setUserScrolled(false);
    }
  }, [status]);

  const sendCurrentMessage = (text: string) => {
    if (isLocked) return;
    sendMessage(
      { text },
      {
        body: {
          conversationId,
          subject,
          chapter,
          studentClass,
          studentName,
          language: language ?? 'english'
        }
      }
    );
  };

  // Server has the real total for the month. Local estimate adds only the
  // current session's tokens that may not be recorded to the server yet.
  const serverUsed = tokenUsage?.used ?? 0;
  const displayUsed = serverUsed + (status === 'streaming' ? localTokenEstimate : 0);
  const displayLimit = tokenUsage?.limit ?? 30000;
  const displayRemaining = Math.max(0, displayLimit - displayUsed);
  const tokenPercent = isUnlimited(displayLimit)
    ? 0
    : Math.min((displayUsed / displayLimit) * 100, 100);

  return (
    <Card className="flex h-[calc(100vh-10rem)] flex-col overflow-hidden p-0">
      <div className="border-b border-slate-200 bg-slate-50 px-5 py-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Chat room</p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">{subject}</h2>
            <p className="mt-1 text-sm text-slate-500">{chapter}</p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-2 text-sm font-medium text-brand-500">
            <MessageSquareMore className="h-4 w-4" />
            {status === 'streaming' ? 'Thinking...' : 'Ready'}
          </div>
        </div>
      </div>

      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 space-y-4 overflow-y-auto px-5 py-6"
      >
        {messages.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">
            Zyvora Tutor will guide {studentName} on {subject} - {chapter}. Ask your first question below.
          </div>
        ) : null}

        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}

        {status === 'streaming' ? (
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.2s]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.1s]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400" />
          </div>
        ) : null}

        {error ? <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">{error.message}</p> : null}
        <div ref={messagesEndRef} />
      </div>

      {isLocked && (
        <div className="border-t border-red-200 bg-red-50 px-5 py-3">
          <div className="flex items-center gap-2 text-sm text-red-700">
            <Lock className="h-4 w-4" />
            <span className="font-medium">Monthly token limit reached.</span>
            <span className="text-red-600">Upgrade your plan to continue chatting.</span>
          </div>
        </div>
      )}

      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (input.trim() && !isLocked) {
            void sendCurrentMessage(input.trim());
            setInput('');
          }
        }}
        className="border-t border-slate-200 bg-white"
      >
        <ChatInput
          input={input}
          setInput={setInput}
          isLoading={status === 'streaming' || isLocked}
          onSubmit={() => {
            if (input.trim() && !isLocked) {
              void sendCurrentMessage(input.trim());
              setInput('');
            }
          }}
        />
      </form>

      {/* Token usage bar - always show */}
      <div className="border-t border-slate-200 bg-slate-50 px-5 py-2">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>
            Tokens: {formatTokenCount(displayUsed)} / {formatTokenCount(displayLimit)} used
          </span>
          <span>
            {isUnlimited(displayLimit)
              ? 'Unlimited plan'
              : `${formatTokenCount(displayRemaining)} remaining`}
          </span>
        </div>
        {!isUnlimited(displayLimit) && (
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-200">
            <div
              className={`h-full rounded-full transition-all ${
                tokenPercent > 90 ? 'bg-red-500' : tokenPercent > 70 ? 'bg-amber-500' : 'bg-brand-500'
              }`}
              style={{ width: `${tokenPercent}%` }}
            />
          </div>
        )}
      </div>
    </Card>
  );
}
