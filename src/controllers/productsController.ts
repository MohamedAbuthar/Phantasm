import { Request, Response } from 'express';
import { ProductService } from '../services/productService';
import { parsePagination, buildPageMeta } from '../utils/pagination';

const svc = new ProductService();

export async function createProduct(req: Request, res: Response): Promise<void> {
  const data = await svc.create(req.body);
  res.status(201).json({ data });
}

export async function listProducts(req: Request, res: Response): Promise<void> {
  const { page, limit } = parsePagination({ page: Number(req.query.page), limit: Number(req.query.limit) });
  const { data, total } = await svc.list({
    page,
    limit,
    search: req.query.search ? String(req.query.search) : undefined,
    brandId: req.query.brandId ? String(req.query.brandId) : undefined,
    categoryId: req.query.categoryId ? String(req.query.categoryId) : undefined,
  });
  res.json({ data, meta: buildPageMeta(total, page, limit) });
}

export async function getProductById(req: Request, res: Response): Promise<void> {
  const data = await svc.getById(String(req.params.id));
  res.json({ data });
}

export async function listProductsByCategory(req: Request, res: Response): Promise<void> {
  const { page, limit } = parsePagination({ page: Number(req.query.page), limit: Number(req.query.limit) });
  const { data, total } = await svc.listByCategory(String(req.params.id), page, limit);
  res.json({ data, meta: buildPageMeta(total, page, limit) });
}


