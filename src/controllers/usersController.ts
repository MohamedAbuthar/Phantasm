import { Request, Response } from 'express';
import { UserService } from '../services/userService';
import { parsePagination, buildPageMeta } from '../utils/pagination';

const svc = new UserService();

export async function registerUser(req: Request, res: Response): Promise<void> {
  const result = await svc.register(req.body);
  res.status(201).json(result);
}

export async function loginUser(req: Request, res: Response): Promise<void> {
  const result = await svc.login(req.body);
  res.json(result);
}

export async function listUsers(req: Request, res: Response): Promise<void> {
  const { page, limit } = parsePagination({ page: Number(req.query.page), limit: Number(req.query.limit) });
  const { data, total } = await svc.list(page, limit);
  res.json({ data, meta: buildPageMeta(total, page, limit) });
}

export async function getUserById(req: Request, res: Response): Promise<void> {
  const data = await svc.getById(String(req.params.id));
  res.json({ data });
}


