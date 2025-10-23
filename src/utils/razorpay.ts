import Razorpay from 'razorpay';
import crypto from 'crypto';

export const razorpay = new Razorpay({
  key_id: String(process.env.RAZORPAY_KEY_ID),
  key_secret: String(process.env.RAZORPAY_KEY_SECRET),
});

export function verifyRazorpaySignature(orderId: string, paymentId: string, signature: string): boolean {
  const body = `${orderId}|${paymentId}`;
  const expected = crypto
    .createHmac('sha256', String(process.env.RAZORPAY_KEY_SECRET))
    .update(body)
    .digest('hex');
  return expected === signature;
}

export function verifyWebhookSignature(payload: string, signature: string): boolean {
  const expected = crypto
    .createHmac('sha256', String(process.env.RAZORPAY_KEY_SECRET))
    .update(payload)
    .digest('hex');
  return expected === signature;
}


