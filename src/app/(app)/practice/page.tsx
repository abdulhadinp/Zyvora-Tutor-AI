"use client";

import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';

const practiceItems = [
  {
    title: 'Weekly revision',
    description: 'पछिल्लो सातामा पढेका chapter लाई पुनरावलोकन गर्नुहोस्.'
  },
  {
    title: 'Past question bank',
    description: 'Exam-style प्रश्नहरू समाधान गरेर confidence build गर्नुहोस्.'
  },
  {
    title: 'Quick drills',
    description: 'Short concept checks with instant Nepali explanations.'
  }
];

export default function PracticePage() {
  const router = useRouter();

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {practiceItems.map((item) => (
        <Card key={item.title}>
          <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
          <p className="mt-3 leading-7 text-slate-600">{item.description}</p>
          <button
            type="button"
            onClick={() => router.push('/chat')}
            className="mt-6 inline-flex rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white"
          >
            Start practice
          </button>
        </Card>
      ))}
    </div>
  );
}