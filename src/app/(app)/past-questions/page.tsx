'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, Brain, Calendar, Filter, Sparkles, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { PROFILE_BASE_COLUMNS, mapProfileRowToUserProfile, type ProfileBaseRow } from '@/lib/profile';
import type { UserProfile } from '@/types';

interface PastQuestion {
  id: string;
  userClass: string;
  subject: string;
  chapter: string;
  topic: string;
  question: string;
  answer?: string;
  marks: number;
  examYear: number;
  examYearBS: string;
  board: string;
  type: string;
  difficulty: string;
}

interface TopicFrequency {
  topic: string;
  chapter: string;
  count: number;
  years: number[];
  lastYear: number;
}

interface Prediction {
  question: string;
  topic: string;
  chapter: string;
  confidence: number;
  reasoning: string;
  marks: number;
  type: string;
}

type TabState = 'questions' | 'frequency' | 'predictions';

export default function PastQuestionsPage() {
  const supabase = createSupabaseBrowserClient();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [tab, setTab] = useState<TabState>('questions');
  const [questions, setQuestions] = useState<PastQuestion[]>([]);
  const [frequency, setFrequency] = useState<TopicFrequency[]>([]);
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [years, setYears] = useState<number[]>([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [predicting, setPredicting] = useState(false);
  const [predictionMethod, setPredictionMethod] = useState('');

  useEffect(() => {
    const load = async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return;
      const { data } = await supabase.from('profiles').select(PROFILE_BASE_COLUMNS).eq('id', userData.user.id).single();
      const p = mapProfileRowToUserProfile(data as unknown as ProfileBaseRow, userData.user.id, userData.user.user_metadata as Record<string, unknown>);
      if (p) setProfile(p);
    };
    void load();
  }, [supabase]);

  const userClass = profile?.class ?? 'SEE';

  useEffect(() => {
    if (!profile) return;
    const loadSubjects = async () => {
      const res = await fetch(`/api/past-questions?class=${userClass}&mode=subjects`);
      if (res.ok) {
        const data = await res.json();
        setSubjects(data.subjects ?? []);
        if (data.subjects?.length > 0 && !selectedSubject) {
          setSelectedSubject(data.subjects[0]);
        }
      }
    };
    void loadSubjects();
  }, [profile, userClass, selectedSubject]);

  useEffect(() => {
    if (!selectedSubject) return;
    const loadYears = async () => {
      const res = await fetch(`/api/past-questions?class=${userClass}&subject=${encodeURIComponent(selectedSubject)}&mode=years`);
      if (res.ok) {
        const data = await res.json();
        setYears(data.years ?? []);
      }
    };
    void loadYears();
  }, [selectedSubject, userClass]);

  const loadQuestions = useCallback(async () => {
    if (!selectedSubject) return;
    let url = `/api/past-questions?class=${userClass}&subject=${encodeURIComponent(selectedSubject)}&mode=questions`;
    if (selectedYear) url += `&year=${selectedYear}`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      setQuestions(data.questions ?? []);
    }
  }, [selectedSubject, selectedYear, userClass]);

  const loadFrequency = useCallback(async () => {
    if (!selectedSubject) return;
    const res = await fetch(`/api/past-questions?class=${userClass}&subject=${encodeURIComponent(selectedSubject)}&mode=frequency`);
    if (res.ok) {
      const data = await res.json();
      setFrequency(data.frequency ?? []);
    }
  }, [selectedSubject, userClass]);

  const generatePredictions = useCallback(async () => {
    if (!selectedSubject) return;
    setPredicting(true);
    try {
      const res = await fetch('/api/predictions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userClass, subject: selectedSubject })
      });
      if (res.ok) {
        const data = await res.json();
        setPredictions(data.predictions ?? []);
        setPredictionMethod(data.method ?? 'pattern');
      }
    } catch {} finally {
      setPredicting(false);
    }
  }, [selectedSubject, userClass]);

  useEffect(() => {
    if (tab === 'questions') void loadQuestions();
    else if (tab === 'frequency') void loadFrequency();
  }, [tab, loadQuestions, loadFrequency]);

  const groupedByChapter = useMemo(() => {
    const groups: Record<string, PastQuestion[]> = {};
    for (const q of questions) {
      if (!groups[q.chapter]) groups[q.chapter] = [];
      groups[q.chapter].push(q);
    }
    return groups;
  }, [questions]);

  if (!profile) return <Card>Loading...</Card>;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Card className="bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-200">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Past Questions & Predictions</h1>
            <p className="mt-1 text-sm text-slate-600">
              15 years of NEB exam questions + AI-powered prediction for upcoming exams
            </p>
          </div>
          <BookOpen className="h-10 w-10 text-indigo-400" />
        </div>
      </Card>

      {/* Filters */}
      <Card>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-slate-400" />
            <select
              value={selectedSubject}
              onChange={(e) => { setSelectedSubject(e.target.value); setSelectedYear(null); }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
            >
              {subjects.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          {tab === 'questions' && (
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-slate-400" />
              <select
                value={selectedYear ?? ''}
                onChange={(e) => setSelectedYear(e.target.value ? parseInt(e.target.value) : null)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="">All Years</option>
                {years.map(y => <option key={y} value={y}>{y} AD</option>)}
              </select>
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="mt-4 flex gap-2 border-t border-slate-200 pt-4">
          <button
            onClick={() => setTab('questions')}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${tab === 'questions' ? 'bg-brand-500 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
          >
            <BookOpen className="mr-1.5 inline h-4 w-4" />
            Past Questions
          </button>
          <button
            onClick={() => setTab('frequency')}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${tab === 'frequency' ? 'bg-brand-500 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
          >
            <TrendingUp className="mr-1.5 inline h-4 w-4" />
            Topic Frequency
          </button>
          <button
            onClick={() => setTab('predictions')}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${tab === 'predictions' ? 'bg-brand-500 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
          >
            <Brain className="mr-1.5 inline h-4 w-4" />
            AI Predictions
          </button>
        </div>
      </Card>

      {/* Past Questions Tab */}
      {tab === 'questions' && (
        <div className="space-y-4">
          {questions.length === 0 ? (
            <Card className="text-center py-12">
              <p className="text-slate-500">No past questions found for the selected filters.</p>
            </Card>
          ) : (
            Object.entries(groupedByChapter).map(([chapter, qs]) => (
              <Card key={chapter}>
                <h3 className="text-lg font-bold text-slate-900">{chapter}</h3>
                <p className="text-xs text-slate-500">{qs.length} questions</p>
                <div className="mt-4 space-y-3">
                  {qs.map((q) => (
                    <div key={q.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-medium text-slate-900">{q.question}</p>
                        <div className="flex shrink-0 items-center gap-2">
                          <Badge variant={q.difficulty === 'easy' ? 'success' : q.difficulty === 'hard' ? 'danger' : 'warning'}>
                            {q.difficulty}
                          </Badge>
                          <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-700">
                            {q.marks}m
                          </span>
                        </div>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" /> {q.examYear} ({q.examYearBS} BS)
                        </span>
                        <span className="rounded bg-slate-200 px-1.5 py-0.5">{q.topic}</span>
                        <span className="rounded bg-slate-200 px-1.5 py-0.5">{q.type}</span>
                        <span>{q.board}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {/* Frequency Tab */}
      {tab === 'frequency' && (
        <Card>
          <h2 className="text-lg font-bold text-slate-900">Topic Frequency Analysis</h2>
          <p className="mt-1 text-sm text-slate-500">How often each topic appeared in past exams — higher frequency = more important</p>

          {frequency.length === 0 ? (
            <p className="mt-6 text-center text-slate-500">No frequency data for selected subject.</p>
          ) : (
            <div className="mt-6 space-y-3">
              {frequency.map((item, i) => {
                const maxCount = frequency[0]?.count ?? 1;
                const widthPercent = (item.count / maxCount) * 100;
                return (
                  <div key={item.topic} className="rounded-xl border border-slate-200 p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          <span className="mr-2 text-slate-400">#{i + 1}</span>
                          {item.topic}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">{item.chapter}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-brand-600">{item.count}x</p>
                        <p className="text-xs text-slate-400">Last: {item.lastYear}</p>
                      </div>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-brand-400 to-indigo-500 transition-all"
                        style={{ width: `${widthPercent}%` }}
                      />
                    </div>
                    <p className="mt-1.5 text-xs text-slate-400">
                      Years: {item.years.join(', ')}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      )}

      {/* Predictions Tab */}
      {tab === 'predictions' && (
        <div className="space-y-4">
          <Card className="border-purple-200 bg-purple-50/50">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">AI Question Predictions</h2>
                <p className="mt-1 text-sm text-slate-600">
                  Based on 15 years of exam patterns, AI predicts likely questions for the upcoming exam.
                </p>
                {predictionMethod && (
                  <p className="mt-1 text-xs text-purple-600">
                    Method: {predictionMethod === 'ai' ? 'AI Analysis (NVIDIA NIM)' : 'Pattern-based frequency analysis'}
                  </p>
                )}
              </div>
              <Button onClick={() => void generatePredictions()} disabled={predicting || !selectedSubject}>
                <Sparkles className="mr-1.5 h-4 w-4" />
                {predicting ? 'Analyzing...' : 'Generate Predictions'}
              </Button>
            </div>
          </Card>

          {predictions.length > 0 && (
            <div className="space-y-3">
              {predictions.map((pred, i) => (
                <Card key={i} className={pred.confidence >= 80 ? 'border-green-200' : pred.confidence >= 60 ? 'border-amber-200' : ''}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                          {i + 1}
                        </span>
                        <p className="text-sm font-semibold text-slate-900">{pred.question}</p>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-2 text-xs">
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-600">{pred.chapter}</span>
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-600">{pred.topic}</span>
                        <span className="rounded bg-indigo-100 px-2 py-0.5 text-indigo-700">{pred.marks} marks</span>
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-600">{pred.type}</span>
                      </div>
                      <p className="mt-2 text-xs text-slate-500">{pred.reasoning}</p>
                    </div>
                    <div className="shrink-0 text-center">
                      <div className={`flex h-12 w-12 items-center justify-center rounded-full text-sm font-bold ${
                        pred.confidence >= 80 ? 'bg-green-100 text-green-700' :
                        pred.confidence >= 60 ? 'bg-amber-100 text-amber-700' :
                        'bg-slate-100 text-slate-700'
                      }`}>
                        {pred.confidence}%
                      </div>
                      <p className="mt-1 text-xs text-slate-400">confidence</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {predictions.length === 0 && !predicting && (
            <Card className="py-12 text-center">
              <Brain className="mx-auto h-10 w-10 text-slate-300" />
              <p className="mt-3 text-slate-500">Click &quot;Generate Predictions&quot; to analyze past patterns and predict upcoming exam questions.</p>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
