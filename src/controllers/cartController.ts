import { Request, Response } from 'express';
import { CartService } from '../services/cartService';

const svc = new CartService();

export async function getCart(req: Request, res: Response): Promise<void> {
  const data = await svc.getCart(String(req.params.customerId));
  res.json({ data });
}

export async function addItem(req: Request, res: Response): Promise<void> {
  const data = await svc.addItem(String(req.params.customerId), req.body);
  res.status(201).json({ data });
}

export async function updateItem(req: Request, res: Response): Promise<void> {
  const data = await svc.updateItem(String(req.params.customerId), String(req.params.id), req.body.quantity);
  res.json({ data });
}

export async function removeItem(req: Request, res: Response): Promise<void> {
  const data = await svc.removeItem(String(req.params.customerId), String(req.params.id));
  res.json({ data });
}

export async function clearCart(req: Request, res: Response): Promise<void> {
  const data = await svc.clearCart(String(req.params.customerId));
  res.json({ data });
}


