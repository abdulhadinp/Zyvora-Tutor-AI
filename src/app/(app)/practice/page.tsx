"use client";

import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';

const practiceItems = [
  {
    title: 'Quick Drill',
    description: '5 questions, 5 minutes. Perfect for quick concept checks.',
    route: '/quiz',
    icon: '⚡'
  },
  {
    title: 'Chapter Test',
    description: '10 questions in NEB/HSEB exam pattern. Great for exam preparation.',
    route: '/quiz',
    icon: '📝'
  },
  {
    title: 'Mock Exam',
    description: 'Full exam simulation with 20 questions, timed and graded.',
    route: '/quiz',
    icon: '🎯'
  },
  {
    title: 'Spaced Revision',
    description: 'AI identifies your weak areas and builds a revision schedule.',
    route: '/analytics',
    icon: '🧠'
  },
  {
    title: 'Past Question Bank',
    description: 'Solve past SEE and +2 exam questions to build confidence.',
    route: '/quiz',
    icon: '📚'
  },
  {
    title: 'Weekly Report',
    description: 'View your progress, weak areas, and personalized recommendations.',
    route: '/reports',
    icon: '📊'
  }
];

export default function PracticePage() {
  const router = useRouter();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Practice & Prepare</h1>
        <p className="mt-2 text-sm text-slate-500">Practice quizzes, mock tests, and revision aligned with NEB/HSEB syllabus.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {practiceItems.map((item) => (
          <Card key={item.title} className="flex flex-col justify-between">
            <div>
              <span className="text-3xl">{item.icon}</span>
              <h3 className="mt-3 text-lg font-bold text-slate-900">{item.title}</h3>
              <p className="mt-2 leading-7 text-slate-600">{item.description}</p>
            </div>
            <button
              type="button"
              onClick={() => router.push(item.route as Parameters<typeof router.push>[0])}
              className="mt-6 inline-flex rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600 transition-colors"
            >
              Start
            </button>
          </Card>
        ))}
      </div>
    </div>
  );
}
