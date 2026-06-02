'use client';

import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Check, Crown, Zap } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

interface PricingPlan {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  price_npr: number;
  billing_interval: string;
  is_highlighted: boolean;
  features: string[];
  cta_label: string;
}

export default function PricingPage() {
  const supabase = createSupabaseBrowserClient();
  const searchParams = useSearchParams();
  const [plans, setPlans] = useState<PricingPlan[]>([]);
  const [currentPlanCode, setCurrentPlanCode] = useState<string>('starter');
  const [loading, setLoading] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const payment = searchParams.get('payment');
    if (payment === 'success') {
      toast.success('Payment successful! Your plan has been upgraded.');
    } else if (payment === 'failed') {
      toast.error('Payment failed. Please try again.');
    }
  }, [searchParams]);

  useEffect(() => {
    const load = async () => {
      const { data: plansData } = await supabase
        .from('pricing_plans')
        .select('id, code, name, subtitle, price_npr, billing_interval, is_highlighted, features, cta_label')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });

      if (plansData) {
        setPlans(plansData as unknown as PricingPlan[]);
      }

      const { data: userData } = await supabase.auth.getUser();
      if (userData.user) {
        const { data: sub } = await supabase
          .from('subscriptions')
          .select('plan_id, pricing_plans(code)')
          .eq('user_id', userData.user.id)
          .in('status', ['active', 'trialing'])
          .order('created_at', { ascending: false })
          .limit(1)
          .single();

        if (sub) {
          const row = sub as unknown as { pricing_plans: { code: string } | null };
          setCurrentPlanCode(row.pricing_plans?.code ?? 'starter');
        }
      }
    };
    void load();
  }, [supabase]);

  const handleUpgrade = async (plan: PricingPlan) => {
    if (plan.price_npr <= 0) return;
    setLoading(plan.id);

    try {
      const res = await fetch('/api/payments/esewa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId: plan.id })
      });

      if (!res.ok) {
        const err = await res.json();
        toast.error(err.error ?? 'Failed to initiate payment');
        setLoading(null);
        return;
      }

      const { gatewayUrl, formData } = await res.json() as { gatewayUrl: string; formData: Record<string, string> };

      const form = formRef.current;
      if (!form) return;

      form.action = gatewayUrl;
      form.method = 'POST';
      form.innerHTML = '';

      for (const [key, value] of Object.entries(formData)) {
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = key;
        input.value = value;
        form.appendChild(input);
      }

      form.submit();
    } catch {
      toast.error('Something went wrong. Please try again.');
      setLoading(null);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-slate-900">Choose Your Plan</h1>
        <p className="mt-2 text-slate-500">Upgrade to unlock more questions and features. Pay securely via eSewa.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {plans.map((plan) => {
          const isCurrent = plan.code === currentPlanCode;
          const features = Array.isArray(plan.features) ? plan.features : [];

          return (
            <Card
              key={plan.id}
              className={`relative flex flex-col ${
                plan.is_highlighted ? 'border-2 border-brand-500 shadow-lg' : ''
              }`}
            >
              {plan.is_highlighted && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand-500 px-4 py-1 text-xs font-bold text-white">
                  Most Popular
                </div>
              )}

              <div className="flex-1">
                <div className="flex items-center gap-2">
                  {plan.code === 'unlimited' ? <Crown className="h-5 w-5 text-amber-500" /> : <Zap className="h-5 w-5 text-brand-500" />}
                  <h3 className="text-lg font-bold text-slate-900">{plan.name}</h3>
                </div>
                <p className="mt-1 text-sm text-slate-500">{plan.subtitle}</p>

                <div className="mt-4">
                  <span className="text-3xl font-bold text-slate-900">
                    {plan.price_npr === 0 ? 'Free' : `Rs. ${plan.price_npr}`}
                  </span>
                  {plan.price_npr > 0 && (
                    <span className="text-sm text-slate-500">/{plan.billing_interval}</span>
                  )}
                </div>

                <ul className="mt-6 space-y-3">
                  {features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8">
                {isCurrent ? (
                  <Button fullWidth disabled variant="secondary">
                    Current Plan
                  </Button>
                ) : plan.price_npr <= 0 ? (
                  <Button fullWidth disabled variant="secondary">
                    {plan.cta_label}
                  </Button>
                ) : (
                  <Button
                    fullWidth
                    onClick={() => void handleUpgrade(plan)}
                    disabled={loading === plan.id}
                  >
                    {loading === plan.id ? 'Redirecting...' : plan.cta_label}
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      <Card className="text-center">
        <p className="text-sm text-slate-600">
          Payments are securely processed by <strong>eSewa</strong>.
          After payment, your plan upgrades immediately. Token limits reset monthly.
        </p>
      </Card>

      <form ref={formRef} className="hidden" />
    </div>
  );
}
