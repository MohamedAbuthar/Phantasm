import { Request, Response } from 'express';
import { CustomerService } from '../services/customerService';

const svc = new CustomerService();

export async function registerCustomer(req: Request, res: Response): Promise<void> {
  const result = await svc.register(req.body);
  res.status(201).json(result);
}

export async function loginCustomer(req: Request, res: Response): Promise<void> {
  const result = await svc.login(req.body);
  res.json(result);
}

export async function getCustomerProfile(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  if (req.auth?.type !== 'customer' || req.auth.id !== id) {
    res.status(403).json({ error: { message: 'Forbidden' } });
    return;
  }
  const data = await svc.getProfile(id);
  res.json({ data });
}

export async function updateCustomerAddress(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  if (req.auth?.type !== 'customer' || req.auth.id !== id) {
    res.status(403).json({ error: { message: 'Forbidden' } });
    return;
  }
  const address = await svc.upsertAddress(id, req.body);
  res.json({ data: address });
}


