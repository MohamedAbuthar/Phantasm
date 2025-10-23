import { Request, Response } from 'express';
import { CategoryService } from '../services/categoryService';
import { parsePagination, buildPageMeta } from '../utils/pagination';

const svc = new CategoryService();

export async function createCategory(req: Request, res: Response): Promise<void> {
  const data = await svc.create(req.body);
  res.status(201).json({ data });
}

export async function listCategories(req: Request, res: Response): Promise<void> {
  const { page, limit } = parsePagination({ page: Number(req.query.page), limit: Number(req.query.limit) });
  const { data, total } = await svc.list(page, limit);
  res.json({ data, meta: buildPageMeta(total, page, limit) });
}

export async function getCategoryById(req: Request, res: Response): Promise<void> {
  const data = await svc.getById(String(req.params.id));
  res.json({ data });
}


