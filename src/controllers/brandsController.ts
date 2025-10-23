import { Request, Response } from 'express';
import { BrandService } from '../services/brandService';
import { parsePagination, buildPageMeta } from '../utils/pagination';

const svc = new BrandService();

export async function createBrand(req: Request, res: Response): Promise<void> {
  const data = await svc.create(req.body);
  res.status(201).json({ data });
}

export async function listBrands(req: Request, res: Response): Promise<void> {
  const { page, limit } = parsePagination({ page: Number(req.query.page), limit: Number(req.query.limit) });
  const { data, total } = await svc.list(page, limit);
  res.json({ data, meta: buildPageMeta(total, page, limit) });
}

export async function getBrandById(req: Request, res: Response): Promise<void> {
  const data = await svc.getById(String(req.params.id));
  res.json({ data });
}


