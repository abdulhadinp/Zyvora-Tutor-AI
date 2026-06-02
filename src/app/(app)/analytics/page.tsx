'use client';

import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Award, Clock, Target, TrendingDown, TrendingUp } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import type { StudentAnalytics, WeakArea } from '@/lib/analytics/weakAreas';

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<StudentAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/analytics');
      if (res.ok) {
        setAnalytics(await res.json());
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  if (isLoading) {
    return <Card>Loading analytics...</Card>;
  }

  if (!analytics) {
    return <Card>Unable to load analytics.</Card>;
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard icon={Target} label="Overall Accuracy" value={`${analytics.overallAccuracy}%`} color="text-brand-500" />
        <StatCard icon={Award} label="Study Streak" value={`${analytics.streakDays} days`} color="text-amber-500" />
        <StatCard icon={Clock} label="Total Study Time" value={formatTime(analytics.totalStudyTime)} color="text-blue-500" />
        <StatCard icon={TrendingDown} label="Weak Areas" value={`${analytics.weakAreas.length}`} color="text-red-500" />
      </div>

      {analytics.topicsToReview.length > 0 && (
        <Card className="border-amber-200 bg-amber-50/50">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            <h3 className="text-lg font-bold text-slate-900">Due for Review</h3>
          </div>
          <p className="mt-2 text-sm text-slate-600">These topics haven&apos;t been studied in 3+ days and need revision:</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {analytics.topicsToReview.map((topic) => (
              <span key={topic} className="rounded-full border border-amber-200 bg-white px-3 py-1 text-sm text-amber-700">
                {topic}
              </span>
            ))}
          </div>
        </Card>
      )}

      {analytics.weakAreas.length > 0 && (
        <Card>
          <div className="flex items-center gap-2">
            <TrendingDown className="h-5 w-5 text-red-500" />
            <h3 className="text-lg font-bold text-slate-900">Weak Areas</h3>
          </div>
          <p className="mt-2 text-sm text-slate-500">Focus on these chapters to improve your overall score.</p>
          <div className="mt-6 space-y-4">
            {analytics.weakAreas.map((area) => (
              <WeakAreaCard key={`${area.subject}-${area.chapter}`} area={area} />
            ))}
          </div>
        </Card>
      )}

      {analytics.strongAreas.length > 0 && (
        <Card>
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-green-500" />
            <h3 className="text-lg font-bold text-slate-900">Strong Areas</h3>
          </div>
          <p className="mt-2 text-sm text-slate-500">You&apos;re performing well in these topics. Keep it up!</p>
          <div className="mt-6 grid gap-3 md:grid-cols-2">
            {analytics.strongAreas.map((area) => (
              <div key={`${area.subject}-${area.chapter}`} className="rounded-xl border border-green-200 bg-green-50/50 p-4">
                <p className="text-sm font-semibold text-slate-900">{area.chapter}</p>
                <p className="mt-1 text-xs text-slate-500">{area.subject}</p>
                <p className="mt-2 text-sm font-medium text-green-600">{area.accuracy}% accuracy</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {analytics.weakAreas.length === 0 && analytics.strongAreas.length === 0 && (
        <Card className="text-center">
          <p className="text-slate-500">Not enough data yet. Start asking questions in Chat and attempt quizzes to see analytics.</p>
        </Card>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }: { icon: typeof Target; label: string; value: string; color: string }) {
  return (
    <Card>
      <div className="flex items-center gap-3">
        <Icon className={`h-5 w-5 ${color}`} />
        <div>
          <p className="text-xs text-slate-500">{label}</p>
          <p className="text-xl font-bold text-slate-900">{value}</p>
        </div>
      </div>
    </Card>
  );
}

function WeakAreaCard({ area }: { area: WeakArea }) {
  const priorityColors = {
    critical: 'border-red-200 bg-red-50/50',
    needs_work: 'border-amber-200 bg-amber-50/50',
    improving: 'border-blue-200 bg-blue-50/50'
  };

  const priorityLabels = {
    critical: 'Critical',
    needs_work: 'Needs Work',
    improving: 'Improving'
  };

  return (
    <div className={`rounded-xl border p-4 ${priorityColors[area.priority]}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-slate-900">{area.chapter}</p>
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
              area.priority === 'critical' ? 'bg-red-100 text-red-700' :
              area.priority === 'needs_work' ? 'bg-amber-100 text-amber-700' :
              'bg-blue-100 text-blue-700'
            }`}>
              {priorityLabels[area.priority]}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">{area.subject}</p>
          <p className="mt-3 text-sm text-slate-600">{area.recommendation}</p>
        </div>
        <div className="text-right">
          <p className="text-lg font-bold text-slate-900">{area.accuracy}%</p>
          <p className="text-xs text-slate-500">{area.questionsCorrect}/{area.questionsAttempted}</p>
        </div>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
        <div
          className={`h-full rounded-full ${
            area.accuracy < 40 ? 'bg-red-500' : area.accuracy < 65 ? 'bg-amber-500' : 'bg-green-500'
          }`}
          style={{ width: `${area.accuracy}%` }}
        />
      </div>
    </div>
  );
}

function formatTime(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.round(seconds / 60)}m`;
  return `${Math.round(seconds / 3600)}h`;
}
