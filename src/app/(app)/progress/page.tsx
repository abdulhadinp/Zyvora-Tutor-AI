'use client';

import { useEffect, useMemo, useState } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { useProgress } from '@/hooks/useProgress';
import { PROFILE_BASE_COLUMNS, mapProfileRowToUserProfile, type ProfileBaseRow } from '@/lib/profile';
import { Card } from '@/components/ui/Card';
import { ProgressOverview } from '@/components/dashboard/ProgressOverview';
import { getClassSubjects } from '@/data/curriculum';
import type { ProgressRecord, UserProfile } from '@/types';

export default function ProgressPage() {
  const supabase = createSupabaseBrowserClient();
  const { progress, isLoading } = useProgress();
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    const load = async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return;

      const { data } = await supabase.from('profiles').select(PROFILE_BASE_COLUMNS).eq('id', userData.user.id).single();
      if (data) {
        setProfile(
          mapProfileRowToUserProfile(
            data as unknown as ProfileBaseRow,
            userData.user.id,
            userData.user.user_metadata as Record<string, unknown>
          ) as UserProfile
        );
      }
    };

    void load();
  }, [supabase]);

  const summary = useMemo(() => {
    const totalChapters = progress.length;
    const totalQuestions = progress.reduce((sum, item) => sum + item.questions_asked, 0);
    const streak = Math.min(Math.max(totalChapters, 1), 14);
    return { totalChapters, totalQuestions, streak };
  }, [progress]);

  if (!profile) {
    return <Card>Progress data load हुँदैछ...</Card>;
  }

  const subjects = getClassSubjects(profile.class, profile.stream);

  return (
    <div className="space-y-6">
      <ProgressOverview {...summary} />

      <div className="grid gap-6">
        {Object.entries(subjects).map(([subject, subjectInfo]) => {
          const studied = progress.filter((entry) => entry.subject === subject) as ProgressRecord[];
          const studiedCount = studied.length;
          const percent = Math.min((studiedCount / Math.max(subjectInfo.chapters.length, 1)) * 100, 100);

          return (
            <Card key={subject}>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{subject}</h3>
                  <p className="mt-1 text-sm text-slate-500">{studiedCount} chapters studied</p>
                </div>
                <div className="text-sm font-medium text-brand-500">{Math.round(percent)}%</div>
              </div>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-200">
                <div className="h-full rounded-full bg-brand-500" style={{ width: `${percent}%` }} />
              </div>
              <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {subjectInfo.chapters.map((chapter) => {
                  const completed = progress.some((entry) => entry.subject === subject && entry.chapter === chapter);
                  return (
                    <div key={chapter} className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                      <span className={completed ? 'mt-1 h-3 w-3 rounded-full bg-green-600' : 'mt-1 h-3 w-3 rounded-full bg-slate-300'} />
                      <span>{chapter}</span>
                    </div>
                  );
                })}
              </div>
            </Card>
          );
        })}
      </div>

      {isLoading ? <Card>Loading progress...</Card> : null}
    </div>
  );
}