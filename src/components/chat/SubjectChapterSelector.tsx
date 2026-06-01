'use client';

import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { getClassSubjects, getChapters } from '@/data/curriculum';
import type { UserClass, UserStream } from '@/types';

interface SelectorProps {
  userClass: UserClass;
  stream: UserStream;
  onStart: (subject: string, chapter: string) => void;
}

export function SubjectChapterSelector({ userClass, stream, onStart }: SelectorProps) {
  const subjects = useMemo(() => getClassSubjects(userClass, stream), [stream, userClass]);
  const subjectNames = Object.keys(subjects);
  const [subject, setSubject] = useState(() => subjectNames[0] ?? '');
  const [chapter, setChapter] = useState(() => subjects[subjectNames[0]]?.chapters[0] ?? '');

  useEffect(() => {
    const nextSubject = subjectNames.includes(subject) ? subject : subjectNames[0] ?? '';
    if (nextSubject !== subject) {
      setSubject(nextSubject);
    }

    const nextChapters = nextSubject ? subjects[nextSubject]?.chapters ?? [] : [];
    if (!nextChapters.includes(chapter)) {
      setChapter(nextChapters[0] ?? '');
    }
  }, [chapter, subject, subjectNames, subjects]);

  useEffect(() => {
    const nextChapters = subject ? subjects[subject]?.chapters ?? [] : [];
    if (nextChapters.length > 0 && !nextChapters.includes(chapter)) {
      setChapter(nextChapters[0]);
    }
  }, [chapter, subject, subjects]);

  const chapters = getChapters(userClass, subject, stream);

  return (
    <Card className="space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Curriculum Navigator</p>
        <h2 className="mt-2 text-xl font-bold text-slate-900">कुन chapter पढ्ने?</h2>
      </div>

      <div className="space-y-4">
        <label className="block text-sm font-medium text-slate-700">
          Subject
          <select
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
            className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-slate-900"
          >
            {subjectNames.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Chapter
          <select
            value={chapter}
            onChange={(event) => setChapter(event.target.value)}
            className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-slate-900"
          >
            {chapters.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
      </div>

      <Button fullWidth onClick={() => onStart(subject, chapter)} disabled={!subject || !chapter}>
        सुरुवात गर्नुहोस्
      </Button>
    </Card>
  );
}