import { Brain, BookOpenText, Mic, ScanText, ShieldCheck, TrendingUp } from 'lucide-react';
import { Card } from '@/components/ui/Card';

const features = [
  { icon: Brain, title: 'Curriculum Locked', subtitle: 'NEB/HSEB only', description: 'Chapter-wise responses keep the tutor focused on exactly what the student is studying.' },
  { icon: Mic, title: 'Voice Input', subtitle: 'Speak Nepali', description: 'Web Speech API lets students ask questions by voice without any external service.' },
  { icon: TrendingUp, title: 'Progress Tracking', subtitle: 'Study smarter', description: 'Track chapters, questions asked, and revision momentum from the dashboard.' },
  { icon: ShieldCheck, title: 'Safe and Scoped', subtitle: 'No off-topic drift', description: 'The assistant stays inside the selected subject and chapter scope every time.' },
  { icon: BookOpenText, title: 'Past Questions', subtitle: 'Exam style practice', description: 'Use old questions and step-by-step explanations to prepare with confidence.' },
  { icon: ScanText, title: 'Simple Nepali', subtitle: 'Easy to understand', description: 'Answers are written in clean Nepali with short sentences and mobile-friendly formatting.' }
];

export function FeaturesSection() {
  return (
    <section id="features" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mb-10 max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-brand-500">Features</p>
        <h2 className="mt-3 text-3xl font-bold text-slate-900">Zyvora Tutor le ke garchha?</h2>
        <p className="mt-4 text-lg leading-8 text-slate-600">Designed for Nepali students who need practical, chapter-specific help instead of generic chatbot answers.</p>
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