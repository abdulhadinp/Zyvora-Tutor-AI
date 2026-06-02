'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { getFacultyOptions } from '@/data/curriculum';
import { PROFILE_BASE_COLUMNS, mapProfileRowToUserProfile, type ProfileBaseRow } from '@/lib/profile';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import type { ChatLanguage, UserClass, UserProfile, UserStream } from '@/types';

export default function ProfilePage() {
  const router = useRouter();
  const supabase = createSupabaseBrowserClient();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [fullName, setFullName] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [studentClass, setStudentClass] = useState<UserClass>('SEE');
  const [faculty, setFaculty] = useState<UserStream>(null);
  const [chatLanguage, setChatLanguage] = useState<ChatLanguage>('english');
  const [isSaving, setIsSaving] = useState(false);

  const facultyOptions = useMemo(() => getFacultyOptions(studentClass), [studentClass]);

  useEffect(() => {
    const load = async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return;

      const { data } = await supabase.from('profiles').select(PROFILE_BASE_COLUMNS).eq('id', userData.user.id).single();
      const nextProfile = mapProfileRowToUserProfile(data as unknown as ProfileBaseRow, userData.user.id, userData.user.user_metadata as Record<string, unknown>);
      if (!nextProfile) return;

      setProfile(nextProfile);
      setFullName(nextProfile.full_name);
      setSchoolName(nextProfile.school_name ?? '');
      setStudentClass(nextProfile.class);
      setFaculty(nextProfile.stream);
      setChatLanguage(nextProfile.chat_language);
    };

    void load();
  }, [supabase]);

  useEffect(() => {
    if (studentClass === 'SEE') {
      setFaculty(null);
    } else if (faculty && !facultyOptions.includes(faculty)) {
      setFaculty(null);
    }
  }, [faculty, facultyOptions, studentClass]);

  const handleSave = async () => {
    if (!profile) return;

    setIsSaving(true);
    const metadata = {
      full_name: fullName,
      user_class: studentClass,
      stream: studentClass === 'Plus2' ? faculty ?? '' : '',
      school_name: schoolName,
      chat_language: chatLanguage,
      onboarding_completed: true
    };

    const { error: authError } = await supabase.auth.updateUser({ data: metadata });
    if (authError) {
      toast.error(authError.message);
      setIsSaving(false);
      return;
    }

    let { error } = await supabase
      .from('profiles')
      .update({
        full_name: fullName,
        class: studentClass,
        stream: studentClass === 'Plus2' ? faculty : null,
        school_name: schoolName || null,
        onboarding_completed: true
      })
      .eq('id', profile.id);

    if (error && error.message.includes('schema cache')) {
      ({ error } = await supabase
        .from('profiles')
        .update({ full_name: fullName, school_name: schoolName || null })
        .eq('id', profile.id));
    }

    setIsSaving(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success('Profile updated');
    router.refresh();
  };

  if (!profile) {
    return <Card>Profile loading...</Card>;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Card>
        <h1 className="text-2xl font-bold text-slate-900">Profile</h1>
        <p className="mt-2 text-sm text-slate-500">Edit name, class, faculty, and school any time. Changes apply across the app after save.</p>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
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
            <select
              value={studentClass}
              onChange={(event) => setStudentClass(event.target.value as UserClass)}
              className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-slate-900"
            >
              <option value="SEE">SEE</option>
              <option value="Plus2">+2</option>
            </select>
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Faculty
            {studentClass === 'Plus2' ? (
              <select
                value={faculty ?? ''}
                onChange={(event) => setFaculty((event.target.value || null) as UserStream)}
                className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-slate-900"
              >
                <option value="">Select faculty</option>
                {facultyOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            ) : (
              <div className="mt-2 rounded-lg border border-dashed border-slate-200 bg-slate-50 px-4 py-2.5 text-slate-500">
                SEE has no faculty
              </div>
            )}
          </label>
        </div>

        <div className="mt-6">
          <label className="block text-sm font-medium text-slate-700">
            AI Chat Language
            <p className="mt-1 text-xs text-slate-400 font-normal">This only affects AI responses in chat. The app interface stays in English.</p>
            <select
              value={chatLanguage}
              onChange={(event) => setChatLanguage(event.target.value as ChatLanguage)}
              className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-slate-900"
            >
              <option value="english">English only</option>
              <option value="nepali">Nepali only (Devanagari)</option>
              <option value="english_nepali">English + Nepali (Romanized)</option>
              <option value="english_nepali_devanagari">English + Nepali (Devanagari)</option>
            </select>
          </label>
        </div>

        <Button className="mt-8" onClick={() => void handleSave()} disabled={isSaving}>
          Save changes
        </Button>
      </Card>
    </div>
  );
}