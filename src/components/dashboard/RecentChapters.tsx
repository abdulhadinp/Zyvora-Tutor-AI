import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import type { Conversation } from '@/types';

interface RecentChaptersProps {
  conversations: Conversation[];
}

export function RecentChapters({ conversations }: RecentChaptersProps) {
  return (
    <Card>
      <div className="mb-5 flex items-center justify-between">
        <h3 className="text-lg font-bold text-slate-900">Recent sessions</h3>
        <Link href="/chat" className="text-sm font-medium text-brand-500 hover:text-brand-600">
          Open chat
        </Link>
      </div>
      <div className="space-y-4">
        {conversations.length === 0 ? (
          <p className="text-sm text-slate-500">अहिलेसम्म कुनै session छैन। Chat सुरु गरेर history बनाउनुहोस्।</p>
        ) : null}
        {conversations.map((conversation) => (
          <div key={conversation.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-semibold text-slate-900">{conversation.subject}</p>
            <p className="mt-1 text-sm text-slate-600">{conversation.chapter}</p>
            <p className="mt-2 text-xs text-slate-400">{new Date(conversation.updated_at).toLocaleString('ne-NP')}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}