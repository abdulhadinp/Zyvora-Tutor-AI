'use client';

import { useCallback, useEffect, useState } from 'react';
import { BarChart3, BookOpen, Calendar, Clock, Target, TrendingUp, Zap } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import type { StudyReport } from '@/lib/analytics/reportGenerator';

export default function ReportsPage() {
  const [report, setReport] = useState<StudyReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/reports');
      if (res.ok) {
        setReport(await res.json());
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  if (isLoading) {
    return <Card>Generating your report...</Card>;
  }

  if (!report) {
    return <Card>Unable to generate report. Try again after a few study sessions.</Card>;
  }

  const { summary, subjectBreakdown, recommendations, studyPlan } = report;

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-r from-brand-500 to-brand-600 text-white">
        <h1 className="text-2xl font-bold">Weekly Progress Report</h1>
        <p className="mt-2 text-brand-100">
          Generated: {new Date(report.generatedAt).toLocaleDateString('ne-NP')}
        </p>
      </Card>

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard icon={Target} label="Accuracy" value={`${summary.accuracy}%`} sub={`${summary.correctAnswers}/${summary.totalQuestions} correct`} />
        <StatCard icon={BookOpen} label="Chapters" value={`${summary.chaptersStudied}`} sub="studied this week" />
        <StatCard icon={Clock} label="Study Time" value={`${summary.studyMinutes}m`} sub="total minutes" />
        <StatCard icon={Zap} label="Tokens Used" value={formatTokens(summary.tokensUsed)} sub="AI tokens consumed" />
      </div>

      {summary.improvement !== 0 && (
        <Card className={summary.improvement > 0 ? 'border-green-200 bg-green-50/50' : 'border-red-200 bg-red-50/50'}>
          <div className="flex items-center gap-2">
            <TrendingUp className={`h-5 w-5 ${summary.improvement > 0 ? 'text-green-500' : 'text-red-500'}`} />
            <p className="text-sm font-semibold text-slate-900">
              {summary.improvement > 0 ? `+${summary.improvement}% improvement` : `${summary.improvement}% drop`} from last week
            </p>
          </div>
        </Card>
      )}

      {subjectBreakdown.length > 0 && (
        <Card>
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-brand-500" />
            <h2 className="text-lg font-bold text-slate-900">Subject Breakdown</h2>
          </div>
          <div className="mt-6 space-y-4">
            {subjectBreakdown.map((subject) => (
              <div key={subject.subject} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-slate-900">{subject.subject}</p>
                  <p className="text-sm font-medium text-brand-500">{subject.accuracy}%</p>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                  <div className="h-full rounded-full bg-brand-500" style={{ width: `${subject.accuracy}%` }} />
                </div>
                {subject.weakChapters.length > 0 && (
                  <p className="mt-3 text-xs text-red-600">Weak: {subject.weakChapters.join(', ')}</p>
                )}
                {subject.strongChapters.length > 0 && (
                  <p className="mt-1 text-xs text-green-600">Strong: {subject.strongChapters.join(', ')}</p>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card>
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-green-500" />
          <h2 className="text-lg font-bold text-slate-900">Recommendations</h2>
        </div>
        <ul className="mt-4 space-y-3">
          {recommendations.map((rec, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-slate-600">
              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-brand-500" />
              {rec}
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-blue-500" />
          <h2 className="text-lg font-bold text-slate-900">Suggested Weekly Plan</h2>
        </div>
        <p className="mt-2 text-sm text-slate-500">AI-generated study plan based on your weak areas and progress.</p>
        <div className="mt-6 space-y-3">
          {studyPlan.map((day) => (
            <div key={day.day} className="flex items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="w-24 text-sm font-semibold text-slate-900">{day.day}</div>
              <div className="flex-1">
                <p className="text-sm text-slate-700">{day.subject} — {day.chapter}</p>
                <p className="mt-1 text-xs text-slate-500">{activityLabel(day.activity)} · {day.estimatedMinutes} min</p>
              </div>
              <ActivityBadge activity={day.activity} />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, sub }: { icon: typeof Target; label: string; value: string; sub: string }) {
  return (
    <Card>
      <div className="flex items-center gap-3">
        <Icon className="h-5 w-5 text-brand-500" />
        <div>
          <p className="text-xs text-slate-500">{label}</p>
          <p className="text-xl font-bold text-slate-900">{value}</p>
          <p className="text-xs text-slate-400">{sub}</p>
        </div>
      </div>
    </Card>
  );
}

function ActivityBadge({ activity }: { activity: string }) {
  const colors: Record<string, string> = {
    revision: 'bg-blue-100 text-blue-700',
    practice: 'bg-amber-100 text-amber-700',
    quiz: 'bg-purple-100 text-purple-700',
    new_topic: 'bg-green-100 text-green-700'
  };
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${colors[activity] ?? 'bg-slate-100 text-slate-600'}`}>
      {activityLabel(activity)}
    </span>
  );
}

function activityLabel(activity: string): string {
  const labels: Record<string, string> = {
    revision: 'Revision',
    practice: 'Practice',
    quiz: 'Quiz',
    new_topic: 'New Topic'
  };
  return labels[activity] ?? activity;
}

function formatTokens(tokens: number): string {
  if (tokens < 1000) return `${tokens}`;
  if (tokens < 1000000) return `${Math.round(tokens / 1000)}K`;
  return `${(tokens / 1000000).toFixed(1)}M`;
}
