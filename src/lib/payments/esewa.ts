import crypto from 'crypto';

const ESEWA_MERCHANT_CODE = process.env.ESEWA_MERCHANT_CODE ?? '';
const ESEWA_SECRET_KEY = process.env.ESEWA_SECRET_KEY ?? '';
const ESEWA_GATEWAY_URL = process.env.ESEWA_GATEWAY_URL ?? 'https://rc-epay.esewa.com.np/api/epay/main/v2/form';
const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

export interface EsewaPaymentParams {
  amount: number;
  taxAmount?: number;
  totalAmount: number;
  transactionUuid: string;
  productCode: string;
  productServiceCharge?: number;
  productDeliveryCharge?: number;
}

export function generateEsewaSignature(message: string): string {
  const hmac = crypto.createHmac('sha256', ESEWA_SECRET_KEY);
  hmac.update(message);
  return hmac.digest('base64');
}

export function buildEsewaFormData(params: EsewaPaymentParams): Record<string, string> {
  const signedFieldNames = 'total_amount,transaction_uuid,product_code';
  const message = `total_amount=${params.totalAmount},transaction_uuid=${params.transactionUuid},product_code=${params.productCode}`;
  const signature = generateEsewaSignature(message);

  return {
    amount: params.amount.toString(),
    tax_amount: (params.taxAmount ?? 0).toString(),
    total_amount: params.totalAmount.toString(),
    transaction_uuid: params.transactionUuid,
    product_code: params.productCode || ESEWA_MERCHANT_CODE,
    product_service_charge: (params.productServiceCharge ?? 0).toString(),
    product_delivery_charge: (params.productDeliveryCharge ?? 0).toString(),
    success_url: `${APP_URL}/api/payments/esewa/verify`,
    failure_url: `${APP_URL}/pricing?payment=failed`,
    signed_field_names: signedFieldNames,
    signature
  };
}

export function verifyEsewaResponse(encodedData: string): { valid: boolean; data: Record<string, string> | null } {
  try {
    const decoded = Buffer.from(encodedData, 'base64').toString('utf-8');
    const data = JSON.parse(decoded) as Record<string, string>;

    const signedFieldNames = data.signed_field_names ?? '';
    const fields = signedFieldNames.split(',');
    const message = fields.map(f => `${f}=${data[f] ?? ''}`).join(',');
    const expectedSignature = generateEsewaSignature(message);

    if (data.signature !== expectedSignature) {
      return { valid: false, data: null };
    }

    return { valid: true, data };
  } catch {
    return { valid: false, data: null };
  }
}

export function getEsewaGatewayUrl(): string {
  return ESEWA_GATEWAY_URL;
}

export function getMerchantCode(): string {
  return ESEWA_MERCHANT_CODE;
}
