import { redirect } from 'next/navigation';
import { DashboardNavbar } from '@/components/layout/DashboardNavbar';
import { DashboardSidebar } from '@/components/layout/DashboardSidebar';
import { PROFILE_BASE_COLUMNS, mapProfileRowToUserProfile, type ProfileBaseRow } from '@/lib/profile';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export default async function AppLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabase = createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profileData } = await supabase.from('profiles').select(PROFILE_BASE_COLUMNS).eq('id', user.id).single();
  const profile = mapProfileRowToUserProfile(profileData as ProfileBaseRow | null, user.id, user.user_metadata as Record<string, unknown>);

  if (!profile) {
    redirect('/onboarding');
  }

  if (!profile.onboarding_completed) {
    redirect('/onboarding');
  }

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <DashboardSidebar profile={profile} />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <DashboardNavbar title="Zyvora Tutor" description="Nepalko AI study companion" profile={profile} />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}