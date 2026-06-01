import { redirect } from 'next/navigation';
import { DashboardNavbar } from '@/components/layout/DashboardNavbar';
import { DashboardSidebar } from '@/components/layout/DashboardSidebar';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { UserProfile } from '@/types';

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

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();

  if (!profile) {
    redirect('/onboarding');
  }

  const typedProfile = profile as UserProfile;

  if (!typedProfile.onboarding_completed) {
    redirect('/onboarding');
  }

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <DashboardSidebar profile={typedProfile} />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <DashboardNavbar title="Zyvora Tutor" description="Nepalko AI study companion" profile={typedProfile} />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}