import { Card } from '@/components/ui/Card';
import { ProgressOverview } from '@/components/dashboard/ProgressOverview';
import { RecentChapters } from '@/components/dashboard/RecentChapters';
import { WelcomeCard } from '@/components/dashboard/WelcomeCard';
import { PROFILE_BASE_COLUMNS, mapProfileRowToUserProfile, type ProfileBaseRow } from '@/lib/profile';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { Conversation, ProgressRecord } from '@/types';

export default async function DashboardPage() {
  const supabase = createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  const { data: profileData } = await supabase.from('profiles').select(PROFILE_BASE_COLUMNS).eq('id', user?.id ?? '').single();
  const profile = mapProfileRowToUserProfile(
    profileData as ProfileBaseRow | null,
    user?.id ?? '',
    user?.user_metadata as Record<string, unknown> | undefined
  );

  if (!profile) {
    return null;
  }

  const [{ data: conversationsData }, { data: progressData }] = await Promise.all([
    supabase.from('conversations').select('*').eq('user_id', user?.id ?? '').order('updated_at', { ascending: false }).limit(3),
    supabase.from('progress').select('*').eq('user_id', user?.id ?? '').order('last_studied_at', { ascending: false })
  ]);

  const conversations = (conversationsData ?? []) as Conversation[];
  const progress = (progressData ?? []) as ProgressRecord[];
  const totalChapters = progress.length;
  const totalQuestions = progress.reduce((sum, record) => sum + record.questions_asked, 0);
  const streak = Math.min(Math.max(totalChapters, 1), 14);
  const dailyGoal = 10;
  const studiedSubjects = Array.from(new Set(progress.map((entry) => entry.subject))).slice(0, 3);

  return (
    <div className="space-y-6">
      <WelcomeCard profile={profile} />

      <ProgressOverview totalChapters={totalChapters} totalQuestions={totalQuestions} streak={streak} />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Subjects overview</h3>
              <span className="text-sm text-slate-500">Progress from Supabase</span>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {studiedSubjects.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-5 text-sm text-slate-500 md:col-span-2 xl:col-span-3">
                  अझै कुनै subject progress छैन। Chat गरेर पहिलो chapter start गर्नुहोस्।
                </div>
              ) : null}
              {studiedSubjects.map((subject) => {
                const subjectProgress = progress.filter((entry) => entry.subject === subject);
                const percent = Math.min(subjectProgress.length * 20, 100);
                return (
                  <div key={subject} className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                    <p className="text-sm font-semibold text-slate-900">{subject}</p>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                      <div className="h-full rounded-full bg-brand-500" style={{ width: `${percent}%` }} />
                    </div>
                    <p className="mt-2 text-xs text-slate-500">{percent}% complete</p>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Quick start</h3>
              <span className="text-sm text-slate-500">Kaha bata suru garnus?</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              {studiedSubjects.length > 0 ? studiedSubjects.map((subject) => (
                <span key={subject} className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-700">
                  {subject}
                </span>
              )) : (
                <span className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-700">Compulsory Mathematics</span>
              )}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <p className="text-sm text-slate-500">Daily goal tracker</p>
            <p className="mt-3 text-3xl font-bold text-slate-900">{profile.questions_used_today}/{dailyGoal}</p>
            <div className="mt-4 h-2 rounded-full bg-slate-200">
              <div className="h-full rounded-full bg-brand-500" style={{ width: `${Math.min((profile.questions_used_today / dailyGoal) * 100, 100)}%` }} />
            </div>
            <p className="mt-3 text-sm text-slate-500">आज free tier को limit हेर्नुहोस्।</p>
          </Card>

          <RecentChapters conversations={conversations} />
        </div>
      </div>
    </div>
  );
}