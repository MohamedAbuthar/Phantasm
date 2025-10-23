import { In, Repository } from 'typeorm';
import { AppDataSource } from '../config/data-source';
import { Product } from '../models/Product';
import { Brand } from '../models/Brand';
import { Category } from '../models/Category';
import { ApiError } from '../middleware/errorHandler';

type CreateInput = {
  sku: string;
  name: string;
  description?: string;
  price: number;
  status?: string;
  images?: string[];
  stock?: number;
  brandId: string;
  categoryIds: string[];
};

export class ProductService {
  private readonly productRepo: Repository<Product>;
  private readonly brandRepo: Repository<Brand>;
  private readonly categoryRepo: Repository<Category>;

  constructor() {
    this.productRepo = AppDataSource.getRepository(Product);
    this.brandRepo = AppDataSource.getRepository(Brand);
    this.categoryRepo = AppDataSource.getRepository(Category);
  }

  async create(input: CreateInput): Promise<Product> {
    const existingSku = await this.productRepo.findOne({ where: { sku: input.sku } });
    if (existingSku) throw new ApiError(409, 'SKU already exists');
    const brand = await this.brandRepo.findOne({ where: { id: input.brandId } });
    if (!brand) throw new ApiError(400, 'Brand not found');
    const categories = await this.categoryRepo.find({ where: { id: In(input.categoryIds) } });
    if (categories.length !== input.categoryIds.length) throw new ApiError(400, 'One or more categories not found');
    const entity = this.productRepo.create({
      sku: input.sku,
      name: input.name,
      description: input.description ?? null,
      price: Number(input.price).toFixed(2),
      status: input.status as any,
      images: input.images ?? [],
      stock: input.stock ?? 0,
      brand,
      categories,
    });
    return this.productRepo.save(entity);
  }

  async list(params: { page: number; limit: number; search?: string; brandId?: string; categoryId?: string }): Promise<{ data: Product[]; total: number }> {
    const qb = this.productRepo
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.brand', 'b')
      .leftJoinAndSelect('p.categories', 'c');

    if (params.search) {
      qb.andWhere('(LOWER(p.name) LIKE LOWER(:search) OR LOWER(p.sku) LIKE LOWER(:search))', {
        search: `%${params.search}%`,
      });
    }
    if (params.brandId) qb.andWhere('b.id = :brandId', { brandId: params.brandId });
    if (params.categoryId) qb.andWhere('c.id = :categoryId', { categoryId: params.categoryId });

    qb.take(params.limit).skip((params.page - 1) * params.limit).orderBy('p.createdAt', 'DESC');

    const [data, total] = await qb.getManyAndCount();
    return { data, total };
  }

  async getById(id: string): Promise<Product> {
    const product = await this.productRepo.findOne({ where: { id }, relations: { brand: true, categories: true } });
    if (!product) throw new ApiError(404, 'Product not found');
    return product;
  }

  async listByCategory(categoryId: string, page: number, limit: number): Promise<{ data: Product[]; total: number }> {
    const qb = this.productRepo
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.brand', 'b')
      .leftJoin('p.categories', 'c')
      .where('c.id = :categoryId', { categoryId })
      .take(limit)
      .skip((page - 1) * limit)
      .orderBy('p.createdAt', 'DESC');
    const [data, total] = await qb.getManyAndCount();
    return { data, total };
  }
}


