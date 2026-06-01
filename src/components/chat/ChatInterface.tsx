'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { DefaultChatTransport } from 'ai';
import { useChat } from '@ai-sdk/react';
import { MessageSquareMore } from 'lucide-react';
import { ChatInput } from '@/components/chat/ChatInput';
import { MessageBubble } from '@/components/chat/MessageBubble';
import { Card } from '@/components/ui/Card';

interface ChatInterfaceProps {
  conversationId: string;
  subject: string;
  chapter: string;
  studentClass: string;
  studentName: string;
}

export function ChatInterface({ conversationId, subject, chapter, studentClass, studentName }: ChatInterfaceProps) {
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const [input, setInput] = useState('');
  const transport = useMemo(
    () => new DefaultChatTransport({ api: '/api/chat' }),
    []
  );
  const { messages, sendMessage, status, error } = useChat({ transport });
  const sendCurrentMessage = (text: string) =>
    sendMessage(
      { text },
      {
        body: {
          conversationId,
          subject,
          chapter,
          studentClass,
          studentName
        }
      }
    );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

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

      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-6">
        {messages.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">
            Zyvora Tutor ले {studentName} लाई {subject} को {chapter} बारेमा guide गर्नेछ।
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

      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (input.trim()) {
            void sendCurrentMessage(input.trim());
            setInput('');
          }
        }}
        className="border-t border-slate-200 bg-white"
      >
        <ChatInput
          input={input}
          setInput={setInput}
          isLoading={status === 'streaming'}
          onSubmit={() => {
            if (input.trim()) {
              void sendCurrentMessage(input.trim());
              setInput('');
            }
          }}
        />
      </form>
    </Card>
  );
}