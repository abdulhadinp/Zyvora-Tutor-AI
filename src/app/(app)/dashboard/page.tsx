import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { ProgressOverview } from '@/components/dashboard/ProgressOverview';
import { RecentChapters } from '@/components/dashboard/RecentChapters';
import { WelcomeCard } from '@/components/dashboard/WelcomeCard';
import { PROFILE_BASE_COLUMNS, mapProfileRowToUserProfile, type ProfileBaseRow } from '@/lib/profile';
import { fetchProgressRecords } from '@/lib/progress';
import { getReviewSchedule } from '@/lib/analytics/spacedRepetition';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { Conversation } from '@/types';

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

  let reviewSchedule: Awaited<ReturnType<typeof getReviewSchedule>> = [];
  const [conversationsResult, progress] = await Promise.all([
    supabase.from('conversations').select('*').eq('user_id', user?.id ?? '').order('updated_at', { ascending: false }).limit(3),
    fetchProgressRecords(supabase, user?.id ?? '')
  ]);

  try {
    reviewSchedule = await getReviewSchedule(supabase, user?.id ?? '');
  } catch {}

  const conversations = (conversationsResult.data ?? []) as Conversation[];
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
                  No subject progress yet. Start chatting to begin your first chapter.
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
              <span className="text-sm text-slate-500">Where to start?</span>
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
            <p className="mt-3 text-sm text-slate-500">Today&apos;s usage vs daily goal.</p>
          </Card>

          {reviewSchedule.filter(r => r.priority !== 'upcoming').length > 0 && (
            <Card className="border-amber-200 bg-amber-50/50">
              <p className="text-sm font-semibold text-amber-800">Due for Review</p>
              <div className="mt-3 space-y-2">
                {reviewSchedule.filter(r => r.priority !== 'upcoming').slice(0, 4).map((item) => (
                  <div key={`${item.subject}-${item.chapter}`} className="flex items-center justify-between text-sm">
                    <span className="text-slate-700">{item.chapter}</span>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      item.priority === 'overdue' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {item.priority === 'overdue' ? `${item.daysSinceStudied}d overdue` : 'Today'}
                    </span>
                  </div>
                ))}
              </div>
              <Link href="/quiz" className="mt-4 inline-block text-sm font-medium text-brand-500 hover:text-brand-600">
                Start revision →
              </Link>
            </Card>
          )}

          <RecentChapters conversations={conversations} />
        </div>
      </div>
    </div>
  );
}