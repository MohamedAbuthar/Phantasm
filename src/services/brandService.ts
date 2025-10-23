import { Repository } from 'typeorm';
import { AppDataSource } from '../config/data-source';
import { Brand } from '../models/Brand';
import { ApiError } from '../middleware/errorHandler';

export class BrandService {
  private readonly repo: Repository<Brand>;
  constructor() {
    this.repo = AppDataSource.getRepository(Brand);
  }

  async create(input: { name: string; description?: string; logo?: string; isActive?: boolean }): Promise<Brand> {
    const exists = await this.repo.findOne({ where: { name: input.name } });
    if (exists) throw new ApiError(409, 'Brand name already exists');
    const entity = this.repo.create({
      name: input.name,
      description: input.description ?? null,
      logo: input.logo ?? null,
      isActive: input.isActive ?? true,
    });
    return this.repo.save(entity);
  }

  async list(page: number, limit: number): Promise<{ data: Brand[]; total: number }> {
    const [data, total] = await this.repo.findAndCount({
      take: limit,
      skip: (page - 1) * limit,
      order: { name: 'ASC' },
    });
    return { data, total };
  }

  async getById(id: string): Promise<Brand> {
    const brand = await this.repo.findOne({ where: { id } });
    if (!brand) throw new ApiError(404, 'Brand not found');
    return brand;
  }
}


