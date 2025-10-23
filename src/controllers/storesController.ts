import { Request, Response } from 'express';
import { StoreService } from '../services/storeService';
import { parsePagination, buildPageMeta } from '../utils/pagination';

const svc = new StoreService();

export async function createStore(req: Request, res: Response): Promise<void> {
  const data = await svc.create(req.body);
  res.status(201).json({ data });
}

export async function listStores(req: Request, res: Response): Promise<void> {
  const { page, limit } = parsePagination({ page: Number(req.query.page), limit: Number(req.query.limit) });
  const { data, total } = await svc.list(page, limit);
  res.json({ data, meta: buildPageMeta(total, page, limit) });
}

export async function getStoreById(req: Request, res: Response): Promise<void> {
  const data = await svc.getById(String(req.params.id));
  res.json({ data });
}

export async function addProductToStore(req: Request, res: Response): Promise<void> {
  const data = await svc.addProduct(String(req.params.id), req.body);
  res.status(201).json({ data });
}

export async function nearbyStores(req: Request, res: Response): Promise<void> {
  const latitude = Number(req.query.latitude);
  const longitude = Number(req.query.longitude);
  const radiusKm = Number(req.query.radiusKm || 5);
  const data = await svc.nearby({ latitude, longitude, radiusKm });
  res.json({ data });
}


