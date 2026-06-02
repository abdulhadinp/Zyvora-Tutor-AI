import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';

const badges = ['NEB + HSEB Syllabus Locked', 'Token-based Pricing', 'Smart AI with RAG'];

export function HeroSection() {
  return (
    <section className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
      <div>
        <div className="mb-5 inline-flex rounded-full border border-brand-100 bg-brand-50 px-4 py-2 text-sm font-medium text-brand-600">
          Built for Nepali SEE &amp; +2 students
        </div>
        <h1 className="max-w-2xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
          Your personal <span className="text-brand-500">AI Tutor</span> for exam success
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
          Zyvora Tutor gives you curriculum-locked study guidance, quizzes, weak area analytics, progress reports, and a smart AI that stays within your syllabus. All in one place.
        </p>

        <div className="mt-8 flex flex-col gap-4 sm:flex-row">
          <Link href="/signup">
            <Button className="w-full sm:w-auto">
              Get Started Free
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <a href="#pricing" className="inline-flex w-full items-center justify-center rounded-lg border border-brand-500 bg-white px-4 py-2.5 text-sm font-medium text-brand-500 hover:bg-brand-50 sm:w-auto">
            View Pricing
          </a>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          {badges.map((badge) => (
            <div key={badge} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-green-600" />
              {badge}
            </div>
          ))}
        </div>
      </div>

      <div className="relative">
        <div className="absolute -left-4 top-10 h-24 w-24 rounded-full bg-brand-100 blur-3xl" />
        <div className="absolute bottom-6 right-6 h-32 w-32 rounded-full bg-amber-50 blur-3xl" />
        <div className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-6 shadow-soft">
          <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-4">
            <div>
              <p className="text-sm font-semibold text-slate-900">Chapter Chat</p>
              <p className="text-xs text-slate-500">Compulsory Science &middot; Light</p>
            </div>
            <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-600">Active</span>
          </div>

          <div className="mt-5 space-y-4">
            <div className="ml-auto max-w-[85%] rounded-2xl bg-brand-500 px-4 py-3 text-sm text-white">What is light?</div>
            <div className="max-w-[85%] rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
              Light is a form of energy that allows us to see objects. It travels in a straight line and exhibits reflection and refraction.
            </div>
            <div className="max-w-[85%] rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
              Quick check: What type of image does a plane mirror form?
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-dashed border-brand-100 bg-brand-50 p-4 text-sm text-brand-700">
            Voice input, progress tracking, quizzes, and chapter lock — all in one workflow.
          </div>
        </div>
      </div>
    </section>
  );
}
