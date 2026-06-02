import { createSupabaseServerClient } from '@/lib/supabase/server';
import { buildEsewaFormData, getEsewaGatewayUrl, getMerchantCode } from '@/lib/payments/esewa';
import { rateLimit, rateLimitResponse } from '@/lib/security/rateLimit';
import { isValidUUID } from '@/lib/security/validate';

export async function POST(req: Request) {
  const supabase = createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return new Response('Unauthorized', { status: 401 });
  }

  const { allowed } = rateLimit(`payment:${user.id}`, 5);
  if (!allowed) return rateLimitResponse();

  const body = await req.json() as { planId: string };

  if (!body.planId || !isValidUUID(body.planId)) {
    return new Response('Invalid plan', { status: 400 });
  }

  const { data: plan } = await supabase
    .from('pricing_plans')
    .select('id, code, name, price_npr')
    .eq('id', body.planId)
    .eq('is_active', true)
    .single();

  if (!plan) {
    return new Response('Plan not found', { status: 404 });
  }

  const planRow = plan as { id: string; code: string; name: string; price_npr: number };

  if (planRow.price_npr <= 0) {
    return Response.json({ error: 'Free plans do not require payment.' }, { status: 400 });
  }

  const transactionUuid = crypto.randomUUID();

  const { error: txError } = await supabase.from('payment_transactions').insert([{
    user_id: user.id,
    provider: 'esewa',
    provider_reference: transactionUuid,
    currency: 'NPR',
    amount_npr: planRow.price_npr,
    status: 'pending',
    payload: { plan_id: planRow.id, plan_code: planRow.code }
  }]);

  if (txError) {
    return Response.json({ error: 'Failed to create transaction' }, { status: 500 });
  }

  const formData = buildEsewaFormData({
    amount: planRow.price_npr,
    taxAmount: 0,
    totalAmount: planRow.price_npr,
    transactionUuid,
    productCode: getMerchantCode()
  });

  return Response.json({
    gatewayUrl: getEsewaGatewayUrl(),
    formData
  });
}
