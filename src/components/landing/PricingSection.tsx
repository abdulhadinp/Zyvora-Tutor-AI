import Link from 'next/link';
import { Check } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

const starterItems = ['100 AI questions', 'Core subjects', 'Basic progress tracking'];
const premiumItems = ['4300 AI questions', 'All subjects and chapters', 'Progress tracking + planner', 'Voice input enabled'];
const unlimitedItems = ['Unlimited questions', 'All subjects and chapters', 'Priority support', 'Best for heavy use'];

export function PricingSection() {
  return (
    <section id="pricing" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mb-10 max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-brand-500">Pricing</p>
        <h2 className="mt-3 text-3xl font-bold text-slate-900">Simple pricing for Nepali students</h2>
        <p className="mt-4 text-lg text-slate-600">Starter helps students begin safely. Premium gives the best value at NPR 450, while Unlimited is the highest tier at NPR 1200.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="flex flex-col justify-between border-slate-200">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-slate-400">Free</p>
            <div className="mt-3 flex items-end gap-2">
              <span className="text-4xl font-extrabold text-slate-900">NPR 0</span>
              <span className="pb-1 text-sm text-slate-500">/ month</span>
            </div>
            <ul className="mt-6 space-y-3">
              {starterItems.map((item) => (
                <li key={item} className="flex items-center gap-3 text-sm text-slate-600">
                  <Check className="h-4 w-4 text-green-600" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <Link href="/signup" className="mt-8 inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
            Start free
          </Link>
        </Card>

        <Card className="border-brand-500 bg-brand-50/30">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold uppercase tracking-wider text-brand-500">Premium</p>
            <Badge className="bg-amber-50 text-amber-500">Most popular</Badge>
          </div>
          <div className="mt-3 flex items-end gap-2">
            <span className="text-4xl font-extrabold text-slate-900">NPR 450</span>
            <span className="pb-1 text-sm text-slate-500">/ month</span>
          </div>
          <p className="mt-3 text-sm text-slate-600">Best value for serious SEE and +2 revision. This is the middle plan designed to feel enough compared to the unlimited tier.</p>
          <ul className="mt-6 space-y-3">
            {premiumItems.map((item) => (
              <li key={item} className="flex items-center gap-3 text-sm text-slate-600">
                <Check className="h-4 w-4 text-green-600" />
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <Button variant="primary" fullWidth>
              Pay with eSewa
            </Button>
            <Button variant="secondary" fullWidth>
              Pay with Khalti
            </Button>
          </div>
        </Card>

        <Card className="flex flex-col justify-between border-slate-200">
          <div>
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold uppercase tracking-wider text-slate-400">Unlimited</p>
              <Badge className="bg-slate-100 text-slate-600">Highest tier</Badge>
            </div>
            <div className="mt-3 flex items-end gap-2">
              <span className="text-4xl font-extrabold text-slate-900">NPR 1200</span>
              <span className="pb-1 text-sm text-slate-500">/ month</span>
            </div>
            <p className="mt-3 text-sm text-slate-600">For students who want unrestricted usage and the most support options.</p>
            <ul className="mt-6 space-y-3">
              {unlimitedItems.map((item) => (
                <li key={item} className="flex items-center gap-3 text-sm text-slate-600">
                  <Check className="h-4 w-4 text-green-600" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <Link href="/signup" className="mt-8 inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
            Choose Unlimited
          </Link>
        </Card>
      </div>
    </section>
  );
}