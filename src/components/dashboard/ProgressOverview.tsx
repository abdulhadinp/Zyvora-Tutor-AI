import { Card } from '@/components/ui/Card';

interface ProgressOverviewProps {
  totalChapters: number;
  totalQuestions: number;
  streak: number;
}

export function ProgressOverview({ totalChapters, totalQuestions, streak }: ProgressOverviewProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Card>
        <p className="text-sm text-slate-500">Chapters studied</p>
        <p className="mt-3 text-3xl font-bold text-slate-900">{totalChapters}</p>
      </Card>
      <Card>
        <p className="text-sm text-slate-500">Questions asked</p>
        <p className="mt-3 text-3xl font-bold text-slate-900">{totalQuestions}</p>
      </Card>
      <Card>
        <p className="text-sm text-slate-500">Current streak</p>
        <p className="mt-3 text-3xl font-bold text-slate-900">{streak} days</p>
      </Card>
    </div>
  );
}