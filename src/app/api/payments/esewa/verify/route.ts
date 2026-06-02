import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { verifyEsewaResponse } from '@/lib/payments/esewa';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const encodedData = searchParams.get('data');
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

  if (!encodedData) {
    return NextResponse.redirect(`${appUrl}/pricing?payment=failed&reason=no_data`);
  }

  const { valid, data } = verifyEsewaResponse(encodedData);

  if (!valid || !data) {
    return NextResponse.redirect(`${appUrl}/pricing?payment=failed&reason=invalid_signature`);
  }

  const transactionUuid = data.transaction_uuid;
  const status = data.status;

  if (status !== 'COMPLETE') {
    return NextResponse.redirect(`${appUrl}/pricing?payment=failed&reason=incomplete`);
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

  if (!supabaseUrl || !serviceKey) {
    return NextResponse.redirect(`${appUrl}/pricing?payment=failed&reason=config`);
  }

  const adminSupabase = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });

  const { data: transaction } = await adminSupabase
    .from('payment_transactions')
    .select('id, user_id, status, payload')
    .eq('provider_reference', transactionUuid)
    .eq('status', 'pending')
    .single();

  if (!transaction) {
    return NextResponse.redirect(`${appUrl}/pricing?payment=failed&reason=tx_not_found`);
  }

  const tx = transaction as { id: string; user_id: string; status: string; payload: { plan_id: string; plan_code: string } };

  await adminSupabase.from('payment_transactions').update({
    status: 'completed',
    paid_at: new Date().toISOString(),
    payload: { ...tx.payload, esewa_response: data }
  }).eq('id', tx.id);

  const { data: plan } = await adminSupabase
    .from('pricing_plans')
    .select('id, code, tier_rank')
    .eq('id', tx.payload.plan_id)
    .single();

  if (plan) {
    const planRow = plan as { id: string; code: string; tier_rank: number };

    await adminSupabase.from('subscriptions').upsert({
      user_id: tx.user_id,
      plan_id: planRow.id,
      status: 'active',
      provider: 'esewa',
      provider_subscription_id: transactionUuid,
      current_period_start: new Date().toISOString(),
      current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      current_period_question_count: 0
    }, { onConflict: 'user_id' });

    await adminSupabase.from('profiles').update({
      plan_id: planRow.id,
      is_premium: planRow.tier_rank > 0
    }).eq('id', tx.user_id);
  }

  return NextResponse.redirect(`${appUrl}/pricing?payment=success`);
}
