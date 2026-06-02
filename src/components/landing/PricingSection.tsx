'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

const plans = {
  monthly: [
    {
      code: 'starter',
      name: 'Starter',
      price: 0,
      tokens: '30K',
      label: 'Free forever',
      cta: 'Start free',
      ctaStyle: 'secondary' as const,
      highlighted: false,
      features: [
        '30,000 tokens/month',
        'Core NEB/HSEB subjects',
        'Basic progress tracking',
        'Weak area detection',
        'Limited quiz access'
      ]
    },
    {
      code: 'premium',
      name: 'Premium',
      price: 450,
      tokens: '500K',
      label: 'Best value',
      cta: 'Get Premium',
      ctaStyle: 'primary' as const,
      highlighted: true,
      features: [
        '500,000 tokens/month',
        'All subjects & chapters',
        'Weak area analytics & reports',
        'Weekly progress reports',
        'Quiz & mock tests',
        'Voice input',
        'Spaced repetition scheduler'
      ]
    },
    {
      code: 'unlimited',
      name: 'Unlimited',
      price: 1200,
      tokens: 'Unlimited',
      label: 'Power users',
      cta: 'Go Unlimited',
      ctaStyle: 'secondary' as const,
      highlighted: false,
      features: [
        'Unlimited tokens',
        'All subjects & chapters',
        'Priority AI responses',
        'Full analytics dashboard',
        'Personalized study planner',
        'Mock test generator',
        'Tutor-level explanations',
        'Export progress reports'
      ]
    }
  ],
  quarterly: [
    {
      code: 'starter',
      name: 'Starter',
      price: 0,
      tokens: '30K',
      label: 'Free forever',
      cta: 'Start free',
      ctaStyle: 'secondary' as const,
      highlighted: false,
      features: [
        '30,000 tokens/month',
        'Core NEB/HSEB subjects',
        'Basic progress tracking',
        'Weak area detection',
        'Limited quiz access'
      ]
    },
    {
      code: 'premium_quarterly',
      name: 'Premium',
      price: 1080,
      originalPrice: 1350,
      tokens: '500K',
      label: 'Save 20%',
      cta: 'Get Premium',
      ctaStyle: 'primary' as const,
      highlighted: true,
      features: [
        '500,000 tokens/month',
        'All subjects & chapters',
        'Weak area analytics & reports',
        'Weekly progress reports',
        'Quiz & mock tests',
        'Voice input',
        'Spaced repetition scheduler',
        '20% savings vs monthly'
      ]
    },
    {
      code: 'unlimited_quarterly',
      name: 'Unlimited',
      price: 2880,
      originalPrice: 3600,
      tokens: 'Unlimited',
      label: 'Save 20%',
      cta: 'Go Unlimited',
      ctaStyle: 'secondary' as const,
      highlighted: false,
      features: [
        'Unlimited tokens',
        'All subjects & chapters',
        'Priority AI responses',
        'Full analytics dashboard',
        'Personalized study planner',
        'Mock test generator',
        'Tutor-level explanations',
        'Export progress reports',
        '20% savings vs monthly'
      ]
    }
  ]
};

export function PricingSection() {
  const [billing, setBilling] = useState<'monthly' | 'quarterly'>('monthly');
  const activePlans = plans[billing];

  return (
    <section id="pricing" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mb-10 max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-brand-500">Pricing</p>
        <h2 className="mt-3 text-3xl font-bold text-slate-900">Token-based pricing for Nepali students</h2>
        <p className="mt-4 text-lg text-slate-600">
          Pay for what you use. Tokens measure AI usage — longer answers cost more tokens, short answers cost less. Save 20% with 3-month plans.
        </p>
      </div>

      <div className="mb-8 inline-flex rounded-full border border-slate-200 bg-slate-50 p-1">
        <button
          type="button"
          onClick={() => setBilling('monthly')}
          className={`rounded-full px-5 py-2 text-sm font-medium transition-colors ${
            billing === 'monthly' ? 'bg-brand-500 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Monthly
        </button>
        <button
          type="button"
          onClick={() => setBilling('quarterly')}
          className={`rounded-full px-5 py-2 text-sm font-medium transition-colors ${
            billing === 'quarterly' ? 'bg-brand-500 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          3-Month <span className="ml-1 text-xs opacity-80">-20%</span>
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {activePlans.map((plan) => (
          <Card
            key={plan.code}
            className={`flex flex-col justify-between ${plan.highlighted ? 'border-brand-500 bg-brand-50/30' : 'border-slate-200'}`}
          >
            <div>
              <div className="flex items-center justify-between">
                <p className={`text-sm font-semibold uppercase tracking-wider ${plan.highlighted ? 'text-brand-500' : 'text-slate-400'}`}>
                  {plan.name}
                </p>
                {plan.highlighted && <Badge className="bg-amber-50 text-amber-500">{plan.label}</Badge>}
                {!plan.highlighted && plan.label !== 'Free forever' && (
                  <Badge className="bg-slate-100 text-slate-600">{plan.label}</Badge>
                )}
              </div>
              <div className="mt-3 flex items-end gap-2">
                <span className="text-4xl font-extrabold text-slate-900">NPR {plan.price.toLocaleString()}</span>
                <span className="pb-1 text-sm text-slate-500">/ {billing === 'quarterly' ? '3 months' : 'month'}</span>
              </div>
              {'originalPrice' in plan && plan.originalPrice && (
                <p className="mt-1 text-sm text-slate-400 line-through">NPR {plan.originalPrice.toLocaleString()}</p>
              )}
              <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                {plan.tokens} tokens{billing === 'quarterly' ? '/month' : ''}
              </div>
              <ul className="mt-6 space-y-3">
                {plan.features.map((item) => (
                  <li key={item} className="flex items-center gap-3 text-sm text-slate-600">
                    <Check className="h-4 w-4 shrink-0 text-green-600" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            {plan.highlighted ? (
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                <Button variant="primary" fullWidth>Pay with eSewa</Button>
                <Button variant="secondary" fullWidth>Pay with Khalti</Button>
              </div>
            ) : (
              <Link
                href="/signup"
                className="mt-8 inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                {plan.cta}
              </Link>
            )}
          </Card>
        ))}
      </div>

      <div className="mt-10 rounded-xl border border-slate-200 bg-slate-50 p-6">
        <h3 className="text-sm font-semibold text-slate-900">How tokens work</h3>
        <div className="mt-3 grid gap-4 text-sm text-slate-600 md:grid-cols-3">
          <p>A simple question + answer uses ~200-500 tokens. Detailed explanations use ~1000-2000 tokens.</p>
          <p>Quizzes use fewer tokens since answers are short. Mock tests use more because they include full explanations.</p>
          <p>RAG system answers from local knowledge first (zero tokens), only calls AI for complex questions.</p>
        </div>
      </div>
    </section>
  );
}
