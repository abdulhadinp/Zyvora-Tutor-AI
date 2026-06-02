'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle, Clock, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { getChapters, getClassSubjects } from '@/data/curriculum';
import { PROFILE_BASE_COLUMNS, mapProfileRowToUserProfile, type ProfileBaseRow } from '@/lib/profile';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import type { UserProfile } from '@/types';

interface QuizQuestion {
  id: string;
  question: string;
  options: { key: string; text: string }[];
  correctKey: string;
  explanation: string;
  difficulty: string;
  marks: number;
}

interface QuizResult {
  correct: number;
  wrong: number;
  total: number;
  accuracy: number;
  passed: boolean;
  grade: string;
}

type QuizState = 'setup' | 'active' | 'results';

export default function QuizPage() {
  const supabase = createSupabaseBrowserClient();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [state, setState] = useState<QuizState>('setup');
  const [subject, setSubject] = useState('');
  const [chapter, setChapter] = useState('');
  const [mode, setMode] = useState<'quick' | 'chapter_test' | 'mock_exam'>('quick');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Map<number, string>>(new Map());
  const [timeLeft, setTimeLeft] = useState(0);
  const [startTime, setStartTime] = useState(0);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);

  useEffect(() => {
    const load = async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return;
      const { data } = await supabase.from('profiles').select(PROFILE_BASE_COLUMNS).eq('id', userData.user.id).single();
      const p = mapProfileRowToUserProfile(data as unknown as ProfileBaseRow, userData.user.id, userData.user.user_metadata as Record<string, unknown>);
      if (p) {
        setProfile(p);
        const subjects = getClassSubjects(p.class, p.stream);
        const firstSubject = Object.keys(subjects)[0] ?? '';
        setSubject(firstSubject);
        setChapter(getChapters(p.class, firstSubject, p.stream)[0] ?? '');
      }
    };
    void load();
  }, [supabase]);

  const subjects = useMemo(() => {
    if (!profile) return {};
    return getClassSubjects(profile.class, profile.stream);
  }, [profile]);

  const chapters = useMemo(() => {
    if (!profile || !subject) return [];
    return getChapters(profile.class, subject, profile.stream);
  }, [profile, subject]);

  useEffect(() => {
    if (chapters.length > 0 && !chapters.includes(chapter)) {
      setChapter(chapters[0]);
    }
  }, [chapters, chapter]);

  // Timer
  useEffect(() => {
    if (state !== 'active' || timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timer);
          void handleSubmit();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, timeLeft]);

  const startQuiz = useCallback(async () => {
    if (!profile) return;
    const questionCount = mode === 'quick' ? 5 : mode === 'chapter_test' ? 10 : 20;

    const res = await fetch('/api/quiz', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subject,
        chapter,
        userClass: profile.class,
        stream: profile.stream,
        mode,
        questionCount
      })
    });

    if (!res.ok) return;
    const data = await res.json();
    setQuestions(data.questions);
    setTimeLeft(data.timeLimit);
    setStartTime(Date.now());
    setCurrentIndex(0);
    setAnswers(new Map());
    setResult(null);
    setShowExplanation(false);
    setState('active');
  }, [profile, subject, chapter, mode]);

  const handleSubmit = useCallback(async () => {
    const sessionDuration = Math.round((Date.now() - startTime) / 1000);
    const submittedAnswers = questions.map((q, i) => ({
      questionId: q.id,
      selectedKey: answers.get(i) ?? '',
      timeSpentSeconds: Math.round(sessionDuration / Math.max(questions.length, 1))
    }));

    const questionAnswerMap: Record<string, string> = {};
    for (const q of questions) {
      questionAnswerMap[q.id] = q.correctKey;
    }

    const res = await fetch('/api/quiz/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        answers: submittedAnswers,
        subject,
        chapter,
        mode,
        sessionDurationSeconds: sessionDuration,
        questionAnswerMap
      })
    });

    if (res.ok) {
      setResult(await res.json());
    }
    setState('results');
  }, [questions, answers, startTime, subject, chapter, mode]);

  if (!profile) return <Card>Loading...</Card>;

  if (state === 'setup') {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <Card>
          <h1 className="text-2xl font-bold text-slate-900">Quiz & Mock Test</h1>
          <p className="mt-2 text-sm text-slate-500">Attempt quizzes in NEB/HSEB exam pattern. Get instant grading and explanations.</p>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700">
              Subject
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-slate-900"
              >
                {Object.keys(subjects).map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Chapter
              <select
                value={chapter}
                onChange={(e) => setChapter(e.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-slate-900"
              >
                {chapters.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="mt-6">
            <p className="text-sm font-medium text-slate-700">Mode</p>
            <div className="mt-3 grid gap-3 md:grid-cols-3">
              {([
                { key: 'quick', label: 'Quick Drill', desc: '5 questions, 5 min', icon: '⚡' },
                { key: 'chapter_test', label: 'Chapter Test', desc: '10 questions, 15 min', icon: '📝' },
                { key: 'mock_exam', label: 'Mock Exam', desc: '20 questions, 40 min', icon: '🎯' }
              ] as const).map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setMode(m.key)}
                  className={`rounded-xl border p-4 text-left transition-colors ${
                    mode === m.key ? 'border-brand-500 bg-brand-50' : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <span className="text-2xl">{m.icon}</span>
                  <p className="mt-2 text-sm font-semibold text-slate-900">{m.label}</p>
                  <p className="mt-1 text-xs text-slate-500">{m.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <Button className="mt-8" onClick={() => void startQuiz()}>
            Start Quiz
          </Button>
        </Card>
      </div>
    );
  }

  if (state === 'active' && questions.length > 0) {
    const q = questions[currentIndex];
    const selected = answers.get(currentIndex);

    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">
            Question {currentIndex + 1} / {questions.length}
          </p>
          <div className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">
            <Clock className="h-4 w-4" />
            {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
          </div>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-slate-200">
          <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }} />
        </div>

        <Card>
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-lg font-semibold text-slate-900">{q.question}</h2>
            <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
              q.difficulty === 'easy' ? 'bg-green-100 text-green-700' :
              q.difficulty === 'hard' ? 'bg-red-100 text-red-700' :
              'bg-amber-100 text-amber-700'
            }`}>
              {q.difficulty} · {q.marks} mark{q.marks > 1 ? 's' : ''}
            </span>
          </div>

          <div className="mt-6 space-y-3">
            {q.options.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => {
                  const next = new Map(answers);
                  next.set(currentIndex, opt.key);
                  setAnswers(next);
                }}
                className={`w-full rounded-xl border p-4 text-left text-sm transition-colors ${
                  selected === opt.key
                    ? 'border-brand-500 bg-brand-50 font-medium text-brand-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="mr-3 font-bold uppercase">{opt.key}.</span>
                {opt.text}
              </button>
            ))}
          </div>

          {showExplanation && (
            <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
              <p className="font-semibold">Correct: {q.correctKey.toUpperCase()}</p>
              <p className="mt-1">{q.explanation}</p>
            </div>
          )}
        </Card>

        <div className="flex items-center justify-between">
          <Button
            variant="secondary"
            onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
            disabled={currentIndex === 0}
          >
            Previous
          </Button>
          <Button
            variant="secondary"
            onClick={() => setShowExplanation(!showExplanation)}
          >
            {showExplanation ? 'Hide' : 'Show'} Hint
          </Button>
          {currentIndex < questions.length - 1 ? (
            <Button onClick={() => setCurrentIndex(currentIndex + 1)}>
              Next
            </Button>
          ) : (
            <Button onClick={() => void handleSubmit()}>
              Submit Quiz
            </Button>
          )}
        </div>
      </div>
    );
  }

  if (state === 'results' && result) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <Card className={result.passed ? 'border-green-200 bg-green-50/50' : 'border-red-200 bg-red-50/50'}>
          <div className="text-center">
            {result.passed ? (
              <CheckCircle className="mx-auto h-12 w-12 text-green-500" />
            ) : (
              <XCircle className="mx-auto h-12 w-12 text-red-500" />
            )}
            <h1 className="mt-4 text-3xl font-bold text-slate-900">Grade: {result.grade}</h1>
            <p className="mt-2 text-lg text-slate-600">
              {result.correct} / {result.total} correct ({result.accuracy}%)
            </p>
            <p className="mt-1 text-sm text-slate-500">
              {result.passed ? 'Congratulations! You passed.' : 'Keep practicing. Try again to improve your score.'}
            </p>
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-bold text-slate-900">Review Answers</h2>
          <div className="mt-4 space-y-4">
            {questions.map((q, i) => {
              const userAnswer = answers.get(i);
              const isCorrect = userAnswer === q.correctKey;
              return (
                <div key={q.id} className={`rounded-xl border p-4 ${isCorrect ? 'border-green-200 bg-green-50/30' : 'border-red-200 bg-red-50/30'}`}>
                  <div className="flex items-start gap-2">
                    {isCorrect ? <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-green-500" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />}
                    <div>
                      <p className="text-sm font-medium text-slate-900">{q.question}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        Your answer: {userAnswer?.toUpperCase() ?? 'Not answered'} | Correct: {q.correctKey.toUpperCase()}
                      </p>
                      <p className="mt-2 text-xs text-slate-600">{q.explanation}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <div className="flex gap-4">
          <Button onClick={() => { setState('setup'); setQuestions([]); setResult(null); }}>
            New Quiz
          </Button>
          <Button variant="secondary" onClick={() => void startQuiz()}>
            Retry Same
          </Button>
        </div>
      </div>
    );
  }

  return <Card>Loading quiz...</Card>;
}
