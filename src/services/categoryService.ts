import { Repository } from 'typeorm';
import { AppDataSource } from '../config/data-source';
import { Category } from '../models/Category';
import { ApiError } from '../middleware/errorHandler';

export class CategoryService {
  private readonly repo: Repository<Category>;
  constructor() {
    this.repo = AppDataSource.getRepository(Category);
  }

  async create(input: { name: string; description?: string; image?: string; isActive?: boolean }): Promise<Category> {
    const exists = await this.repo.findOne({ where: { name: input.name } });
    if (exists) throw new ApiError(409, 'Category name already exists');
    const entity = this.repo.create({
      name: input.name,
      description: input.description ?? null,
      image: input.image ?? null,
      isActive: input.isActive ?? true,
    });
    return this.repo.save(entity);
  }

  async list(page: number, limit: number): Promise<{ data: Category[]; total: number }> {
    const [data, total] = await this.repo.findAndCount({
      take: limit,
      skip: (page - 1) * limit,
      order: { name: 'ASC' },
    });
    return { data, total };
  }

  async getById(id: string): Promise<Category> {
    const category = await this.repo.findOne({ where: { id } });
    if (!category) throw new ApiError(404, 'Category not found');
    return category;
  }
}


