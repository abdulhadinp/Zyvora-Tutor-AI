'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ProgressRecord } from '@/types';

interface UseProgressResult {
  progress: ProgressRecord[];
  isLoading: boolean;
  updateProgress: (subject: string, chapter: string) => Promise<void>;
  getSubjectProgress: (subject: string) => ProgressRecord[];
  refreshProgress: () => Promise<void>;
}

export function useProgress(): UseProgressResult {
  const [progress, setProgress] = useState<ProgressRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refreshProgress = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/progress', { method: 'GET' });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error ?? 'Progress fetch failed');
      }

      const data = (await response.json()) as { progress?: ProgressRecord[] } | ProgressRecord[];
      setProgress(Array.isArray(data) ? data : data.progress ?? []);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshProgress();
  }, [refreshProgress]);

  const updateProgress = useCallback(async (subject: string, chapter: string) => {
    const response = await fetch('/api/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subject, chapter })
    });

    if (!response.ok) {
      throw new Error('Progress update failed');
    }

    await refreshProgress();
  }, [refreshProgress]);

  const getSubjectProgress = useCallback(
    (subject: string) => progress.filter((entry) => entry.subject === subject),
    [progress]
  );

  return useMemo(
    () => ({ progress, isLoading, updateProgress, getSubjectProgress, refreshProgress }),
    [getSubjectProgress, isLoading, progress, refreshProgress, updateProgress]
  );
}