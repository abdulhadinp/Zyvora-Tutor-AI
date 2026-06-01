'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { PROFILE_BASE_COLUMNS, mapProfileRowToUserProfile, type ProfileBaseRow } from '@/lib/profile';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import type { UserClass, UserProfile, UserStream } from '@/types';

export default function OnboardingPage() {
  const router = useRouter();
  const supabase = createSupabaseBrowserClient();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [fullName, setFullName] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [studentClass, setStudentClass] = useState<UserClass>('SEE');
  const [stream, setStream] = useState<UserStream>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return;

      const { data } = await supabase
        .from('profiles')
        .select(PROFILE_BASE_COLUMNS)
        .eq('id', userData.user.id)
        .single();

      if (data) {
        const nextProfile = mapProfileRowToUserProfile(
          data as unknown as ProfileBaseRow,
          userData.user.id,
          userData.user.user_metadata as Record<string, unknown>
        );
        if (!nextProfile) {
          return;
        }
        setProfile(nextProfile);
        setFullName(nextProfile.full_name);
        setStudentClass(nextProfile.class);
        setStream(nextProfile.stream);
        setSchoolName(nextProfile.school_name ?? '');
      }
    };

    void load();
  }, [supabase]);

  const handleSubmit = async () => {
    if (!profile) return;
    setIsSaving(true);
    const { error: authError } = await supabase.auth.updateUser({
      data: {
        full_name: fullName,
        user_class: studentClass,
        stream: stream ?? '',
        school_name: schoolName,
        onboarding_completed: true
      }
    });

    if (authError) {
      toast.error(authError.message);
      setIsSaving(false);
      return;
    }

    // Do not write `stream` or `onboarding_completed` here while remote schema might be behind.
    // Both values are still stored in auth metadata above for runtime use.
    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: fullName,
        school_name: schoolName || null
      })
      .eq('id', profile.id);

    setIsSaving(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success('Onboarding पूरा भयो');
    router.push('/dashboard');
    router.refresh();
  };

  if (!profile) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4 py-12">
        <Card className="max-w-md text-center">
          <p className="text-slate-500">तपाईंको profile load हुँदैछ...</p>
        </Card>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <Card className="w-full max-w-xl">
        <h1 className="text-3xl font-bold text-slate-900">Welcome to Zyvora Tutor</h1>
        <p className="mt-3 text-slate-600">तपाईंको class र stream सेट गरेर curriculum view तयार गर्नुहोस्।</p>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700">
            Full name
            <Input value={fullName} onChange={(event) => setFullName(event.target.value)} className="mt-2" />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            School name
            <Input value={schoolName} onChange={(event) => setSchoolName(event.target.value)} className="mt-2" />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Class
            <select value={studentClass} onChange={(event) => setStudentClass(event.target.value as UserClass)} className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-slate-900">
              <option value="SEE">SEE</option>
              <option value="Plus2">+2</option>
            </select>
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Stream
            <select value={stream ?? ''} onChange={(event) => setStream((event.target.value || null) as UserStream)} className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-slate-900">
              <option value="">Select stream</option>
              <option value="Science">Science</option>
              <option value="Management">Management</option>
              <option value="Humanities">Humanities</option>
            </select>
          </label>
        </div>

        <Button className="mt-8" onClick={() => void handleSubmit()} disabled={isSaving}>
          Continue to dashboard
        </Button>
      </Card>
    </main>
  );
}