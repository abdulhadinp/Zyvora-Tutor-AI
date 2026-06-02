import { Brain, BookOpenText, BarChart3, Mic, ShieldCheck, TrendingUp } from 'lucide-react';
import { Card } from '@/components/ui/Card';

const features = [
  { icon: Brain, title: 'Curriculum Locked', subtitle: 'NEB/HSEB only', description: 'Every response stays within your selected subject and chapter. No off-topic drift, no hallucinations outside syllabus.' },
  { icon: Mic, title: 'Voice Input', subtitle: 'Speak to learn', description: 'Ask questions by voice using Web Speech API. Perfect for when typing feels slow or you want to practice pronunciation.' },
  { icon: TrendingUp, title: 'Weak Area Detection', subtitle: 'Study smarter', description: 'AI identifies chapters where you score lowest and recommends focused revision with spaced repetition scheduling.' },
  { icon: ShieldCheck, title: 'Quiz & Mock Tests', subtitle: 'Exam pattern', description: 'Timed quizzes matching NEB/HSEB format with instant grading, explanations, and progress tracking per attempt.' },
  { icon: BookOpenText, title: 'Past Questions', subtitle: 'Real exam prep', description: 'Practice with actual past exam questions. Get step-by-step solutions and explanations for every answer.' },
  { icon: BarChart3, title: 'Weekly Reports', subtitle: 'Track everything', description: 'AI-generated progress reports with accuracy stats, study time, recommendations, and a personalized weekly study plan.' }
];

export function FeaturesSection() {
  return (
    <section id="features" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mb-10 max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-brand-500">Features</p>
        <h2 className="mt-3 text-3xl font-bold text-slate-900">Everything you need to ace your exams</h2>
        <p className="mt-4 text-lg leading-8 text-slate-600">Not just another AI chatbot. Zyvora is a complete study system designed for Nepali students who want practical, chapter-specific help.</p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <Card key={feature.title} className="h-full">
              <div className="mb-5 inline-flex rounded-2xl bg-brand-50 p-3 text-brand-500">
                <Icon className="h-6 w-6" />
              </div>
              <p className="text-sm font-semibold uppercase tracking-wider text-slate-400">{feature.subtitle}</p>
              <h3 className="mt-2 text-xl font-bold text-slate-900">{feature.title}</h3>
              <p className="mt-3 leading-7 text-slate-600">{feature.description}</p>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
