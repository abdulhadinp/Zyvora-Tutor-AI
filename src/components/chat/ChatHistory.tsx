'use client';

import { useCallback, useEffect, useState } from 'react';
import { Check, Download, MessageSquare, Pencil, Plus, Trash2, X } from 'lucide-react';

interface ConversationItem {
  id: string;
  subject: string;
  chapter: string;
  title: string | null;
  message_count: number;
  updated_at: string;
}

interface ChatHistoryProps {
  activeConversationId: string;
  onSelect: (id: string, subject: string, chapter: string) => void;
  onNewChat: () => void;
  refreshKey?: number;
}

export function ChatHistory({ activeConversationId, onSelect, onNewChat, refreshKey }: ChatHistoryProps) {
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const loadConversations = useCallback(async () => {
    try {
      const res = await fetch('/api/conversations');
      if (res.ok) {
        const data = await res.json() as { conversations: ConversationItem[] };
        setConversations(data.conversations);
      }
    } catch {}
  }, []);

  useEffect(() => {
    void loadConversations();
  }, [loadConversations, refreshKey]);

  const handleRename = async (id: string) => {
    if (!editTitle.trim()) {
      setEditingId(null);
      return;
    }
    await fetch('/api/conversations', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, title: editTitle.trim() })
    });
    setEditingId(null);
    void loadConversations();
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/conversations?id=${id}`, { method: 'DELETE' });
    void loadConversations();
    if (id === activeConversationId) {
      onNewChat();
    }
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
        <h3 className="text-sm font-semibold text-slate-900">Chat History</h3>
        <button
          type="button"
          onClick={onNewChat}
          className="inline-flex items-center gap-1 rounded-lg bg-brand-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-600"
        >
          <Plus className="h-3 w-3" />
          New
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {conversations.length === 0 ? (
          <p className="px-4 py-6 text-center text-xs text-slate-400">No conversations yet. Start a new chat!</p>
        ) : (
          <div className="space-y-1 p-2">
            {conversations.map((conv) => {
              const isActive = conv.id === activeConversationId;
              const isEditing = editingId === conv.id;
              const displayName = conv.title || `${conv.subject} - ${conv.chapter}`;

              return (
                <div
                  key={conv.id}
                  className={`group relative rounded-lg px-3 py-2 text-sm transition-colors ${
                    isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {isEditing ? (
                    <div className="flex items-center gap-1">
                      <input
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') void handleRename(conv.id);
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                        className="flex-1 rounded border border-slate-300 px-2 py-0.5 text-xs"
                        autoFocus
                      />
                      <button type="button" onClick={() => void handleRename(conv.id)} className="text-green-600">
                        <Check className="h-3 w-3" />
                      </button>
                      <button type="button" onClick={() => setEditingId(null)} className="text-slate-400">
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelect(conv.id, conv.subject, conv.chapter)}
                      className="flex w-full items-start gap-2 text-left"
                    >
                      <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-50" />
                      <div className="flex-1 min-w-0">
                        <p className="truncate font-medium">{displayName}</p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {conv.message_count} messages
                        </p>
                      </div>
                    </button>
                  )}

                  {!isEditing && (
                    <div className="absolute right-2 top-2 hidden items-center gap-1 group-hover:flex">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingId(conv.id);
                          setEditTitle(conv.title || `${conv.subject} - ${conv.chapter}`);
                        }}
                        className="rounded p-0.5 text-slate-400 hover:text-slate-700"
                        title="Rename"
                      >
                        <Pencil className="h-3 w-3" />
                      </button>
                      <a
                        href={`/api/export?conversationId=${conv.id}&format=pdf`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="rounded p-0.5 text-slate-400 hover:text-blue-600"
                        title="Export as PDF"
                      >
                        <Download className="h-3 w-3" />
                      </a>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          void handleDelete(conv.id);
                        }}
                        className="rounded p-0.5 text-slate-400 hover:text-red-600"
                        title="Delete"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
