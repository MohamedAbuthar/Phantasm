import { Request, Response } from 'express';
import { PaymentService } from '../services/paymentService';

const svc = new PaymentService();

export async function createRazorpay(req: Request, res: Response): Promise<void> {
  const data = await svc.createRazorpayOrder(String(req.params.id));
  res.status(201).json({ data });
}

export async function verifyPayment(req: Request, res: Response): Promise<void> {
  const { paymentId, signature } = req.body;
  await svc.verifyPayment(String(req.params.id), paymentId, signature);
  res.json({ ok: true });
}

export async function webhook(req: Request, res: Response): Promise<void> {
  const signature = String(req.headers['x-razorpay-signature'] || '');
  await svc.handleWebhook(JSON.stringify(req.body), signature);
  res.json({ ok: true });
}

export async function getPayment(req: Request, res: Response): Promise<void> {
  const data = await svc.fetchPayment(String(req.params.paymentId));
  res.json({ data });
}


