import type { SupabaseClient } from '@supabase/supabase-js';

export const PLAN_TOKEN_LIMITS: Record<string, number> = {
  starter: 30000,
  premium: 500000,
  premium_quarterly: 500000,
  unlimited: Number.MAX_SAFE_INTEGER,
  unlimited_quarterly: Number.MAX_SAFE_INTEGER
};

export interface TokenUsage {
  used: number;
  limit: number;
  remaining: number;
  isLocked: boolean;
  planCode: string;
  resetDate: string;
}

export async function getTokenUsage(supabase: SupabaseClient, userId: string): Promise<TokenUsage> {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  let used = 0;
  try {
    const { data: usageRows, error } = await supabase
      .from('usage_ledger')
      .select('tokens_used')
      .eq('user_id', userId)
      .gte('created_at', monthStart);

    if (!error && usageRows) {
      used = (usageRows as { tokens_used: number | null }[])
        .reduce((sum, row) => sum + (row.tokens_used ?? 0), 0);
    }
  } catch {}

  const planCode = await getUserPlanCode(supabase, userId);
  const limit = PLAN_TOKEN_LIMITS[planCode] ?? PLAN_TOKEN_LIMITS.starter;
  const remaining = Math.max(0, limit - used);
  const isLocked = limit !== Number.MAX_SAFE_INTEGER && used >= limit;

  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const resetDate = nextMonth.toISOString().slice(0, 10);

  return { used, limit, remaining, isLocked, planCode, resetDate };
}

async function getUserPlanCode(supabase: SupabaseClient, userId: string): Promise<string> {
  try {
    const { data, error } = await supabase
      .from('subscriptions')
      .select('plan_id, status, pricing_plans(code)')
      .eq('user_id', userId)
      .in('status', ['active', 'trialing'])
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (!error && data) {
      const row = data as unknown as { pricing_plans: { code: string } | null };
      if (row.pricing_plans?.code) {
        return row.pricing_plans.code;
      }
    }
  } catch {}

  return 'starter';
}

export function formatTokenCount(tokens: number): string {
  if (tokens >= Number.MAX_SAFE_INTEGER) return 'Unlimited';
  if (tokens >= 1000000) return `${(tokens / 1000000).toFixed(1)}M`;
  if (tokens >= 1000) return `${Math.round(tokens / 1000)}K`;
  return `${tokens}`;
}

export function isUnlimited(limit: number): boolean {
  return limit >= Number.MAX_SAFE_INTEGER;
}
