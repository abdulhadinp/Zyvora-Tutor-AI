import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function CTASection() {
  return (
    <section className="px-4 pb-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl rounded-[2rem] bg-brand-500 px-6 py-16 text-white sm:px-10 lg:px-16">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold sm:text-4xl">आजै Zyvora Tutor बाट study सुरु गर्नुहोस्</h2>
          <p className="mt-4 text-lg leading-8 text-brand-50">Student-friendly AI guidance, chapter-specific help, and a dashboard your founder can actually manage.</p>
          <div className="mt-8 flex flex-col gap-4 sm:flex-row">
            <Link href="/signup">
              <Button variant="secondary" className="bg-white text-brand-500 hover:bg-brand-50">
                Account बनाउनुहोस्
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}