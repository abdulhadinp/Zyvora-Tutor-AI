import { Card } from '@/components/ui/Card';
import { PROFILE_BASE_COLUMNS, mapProfileRowToUserProfile, type ProfileBaseRow } from '@/lib/profile';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { Conversation, ProgressRecord, UserProfile } from '@/types';

export default async function AdminPage() {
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

  if (profile.role !== 'admin') {
    return (
      <Card>
        <h1 className="text-xl font-bold text-slate-900">Access denied</h1>
        <p className="mt-2 text-slate-600">यो section केवल admin को लागि हो।</p>
      </Card>
    );
  }

  const [{ data: usersData }, { data: conversationsData }, { data: progressData }] = await Promise.all([
    supabase.from('profiles').select(PROFILE_BASE_COLUMNS).order('created_at', { ascending: false }).limit(20),
    supabase.from('conversations').select('*').order('updated_at', { ascending: false }).limit(20),
    supabase.from('progress').select('*').order('last_studied_at', { ascending: false }).limit(20)
  ]);

  return (
    <div className="space-y-6">
      <Card className="bg-brand-500 text-white">
        <h1 className="text-3xl font-bold">Zyvora Tutor Admin Dashboard</h1>
        <p className="mt-3 text-brand-50">Users, progress, conversations, and system health एकै ठाउँमा।</p>
      </Card>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card>
          <p className="text-sm text-slate-500">Users</p>
          <p className="mt-3 text-3xl font-bold text-slate-900">{usersData?.length ?? 0}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Conversations</p>
          <p className="mt-3 text-3xl font-bold text-slate-900">{conversationsData?.length ?? 0}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Progress rows</p>
          <p className="mt-3 text-3xl font-bold text-slate-900">{progressData?.length ?? 0}</p>
        </Card>
      </div>

      <Card>
        <h2 className="text-lg font-bold text-slate-900">Latest users</h2>
        <div className="mt-6 overflow-hidden rounded-xl border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-slate-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Class</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Premium</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {((usersData ?? []) as unknown as UserProfile[]).map((userItem) => (
                <tr key={userItem.id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{userItem.full_name}</td>
                  <td className="px-4 py-3 text-slate-600">{userItem.class}</td>
                  <td className="px-4 py-3 text-slate-600">{userItem.role}</td>
                  <td className="px-4 py-3 text-slate-600">{userItem.is_premium ? 'Yes' : 'No'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <h2 className="text-lg font-bold text-slate-900">Latest conversations</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {((conversationsData ?? []) as Conversation[]).map((item) => (
            <div key={item.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
              <p className="font-semibold text-slate-900">{item.subject}</p>
              <p className="mt-1">{item.chapter}</p>
              <p className="mt-2 text-xs text-slate-400">{new Date(item.updated_at).toLocaleString('ne-NP')}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="text-lg font-bold text-slate-900">Latest progress</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {((progressData ?? []) as ProgressRecord[]).map((item) => (
            <div key={item.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
              <p className="font-semibold text-slate-900">{item.subject}</p>
              <p className="mt-1">{item.chapter}</p>
              <p className="mt-2 text-xs text-slate-400">Questions: {item.questions_asked}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}