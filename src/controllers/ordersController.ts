import { Request, Response } from 'express';
import { OrderService } from '../services/orderService';
import { parsePagination, buildPageMeta } from '../utils/pagination';
import { OrderStatus } from '../types/enums';

const svc = new OrderService();

export async function createOrder(req: Request, res: Response): Promise<void> {
  const data = await svc.createFromCart(String(req.params.customerId), req.body?.shippingAddress);
  res.status(201).json({ data });
}

export async function listCustomerOrders(req: Request, res: Response): Promise<void> {
  const { page, limit } = parsePagination({ page: Number(req.query.page), limit: Number(req.query.limit) });
  const { data, total } = await svc.listForCustomer(String(req.params.customerId), page, limit);
  res.json({ data, meta: buildPageMeta(total, page, limit) });
}

export async function getOrderById(req: Request, res: Response): Promise<void> {
  const data = await svc.getById(String(req.params.id));
  res.json({ data });
}

export async function adminListOrders(req: Request, res: Response): Promise<void> {
  const { page, limit } = parsePagination({ page: Number(req.query.page), limit: Number(req.query.limit) });
  const { data, total } = await svc.adminList(page, limit);
  res.json({ data, meta: buildPageMeta(total, page, limit) });
}

export async function updateOrderStatus(req: Request, res: Response): Promise<void> {
  const data = await svc.updateStatus(String(req.params.id), req.body.status as OrderStatus);
  res.json({ data });
}


