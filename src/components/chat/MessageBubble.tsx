import { Bot } from 'lucide-react';
import { cx } from '@/lib/utils';
import type { UIMessage } from 'ai';

interface MessageBubbleProps {
  message: UIMessage;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user';
  const text = message.parts
    .filter((part) => part.type === 'text')
    .map((part) => ('text' in part ? part.text : ''))
    .join('');

  return (
    <div className={cx('flex gap-3', isUser ? 'justify-end' : 'justify-start')}>
      {!isUser ? (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-500">
          <Bot className="h-5 w-5" />
        </div>
      ) : null}
      <div className={cx('max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-7 shadow-sm', isUser ? 'bg-brand-500 text-white' : 'border border-slate-200 bg-white text-slate-700')}>
        <p className="whitespace-pre-wrap">{text}</p>
      </div>
    </div>
  );
}