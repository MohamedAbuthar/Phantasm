import { Repository } from 'typeorm';
import { AppDataSource } from '../config/data-source';
import { Store } from '../models/Store';
import { StoreProduct } from '../models/StoreProduct';
import { Product } from '../models/Product';
import { ApiError } from '../middleware/errorHandler';

export class StoreService {
  private readonly storeRepo: Repository<Store>;
  private readonly storeProductRepo: Repository<StoreProduct>;
  private readonly productRepo: Repository<Product>;

  constructor() {
    this.storeRepo = AppDataSource.getRepository(Store);
    this.storeProductRepo = AppDataSource.getRepository(StoreProduct);
    this.productRepo = AppDataSource.getRepository(Product);
  }

  async create(input: {
    code: string;
    name: string;
    contact?: string;
    street: string;
    city: string;
    state: string;
    country: string;
    postalCode: string;
    latitude: number;
    longitude: number;
    isActive?: boolean;
  }): Promise<Store> {
    const exists = await this.storeRepo.findOne({ where: { code: input.code } });
    if (exists) throw new ApiError(409, 'Store code already exists');
    const entity = this.storeRepo.create({
      code: input.code,
      name: input.name,
      contact: input.contact ?? null,
      street: input.street,
      city: input.city,
      state: input.state,
      country: input.country,
      postalCode: input.postalCode,
      latitude: input.latitude,
      longitude: input.longitude,
      isActive: input.isActive ?? true,
    });
    return this.storeRepo.save(entity);
  }

  async list(page: number, limit: number): Promise<{ data: Store[]; total: number }> {
    const [data, total] = await this.storeRepo.findAndCount({
      take: limit,
      skip: (page - 1) * limit,
      order: { name: 'ASC' },
    });
    return { data, total };
  }

  async getById(id: string): Promise<Store> {
    const store = await this.storeRepo.findOne({ where: { id }, relations: { storeProducts: true } });
    if (!store) throw new ApiError(404, 'Store not found');
    return store;
  }

  async addProduct(storeId: string, input: { productId: string; stock: number; priceOverride?: number | null }): Promise<StoreProduct> {
    const store = await this.storeRepo.findOne({ where: { id: storeId } });
    if (!store) throw new ApiError(404, 'Store not found');
    const product = await this.productRepo.findOne({ where: { id: input.productId } });
    if (!product) throw new ApiError(404, 'Product not found');
    let sp = await this.storeProductRepo.findOne({ where: { store: { id: storeId }, product: { id: input.productId } }, relations: { store: true, product: true } });
    if (!sp) {
      sp = this.storeProductRepo.create({ store, product, stock: input.stock, priceOverride: input.priceOverride != null ? Number(input.priceOverride).toFixed(2) : null });
    } else {
      sp.stock = input.stock;
      sp.priceOverride = input.priceOverride != null ? Number(input.priceOverride).toFixed(2) : null;
    }
    return this.storeProductRepo.save(sp);
  }

  async nearby(params: { latitude: number; longitude: number; radiusKm: number }): Promise<Array<Store & { distance_km: number }>> {
    const { latitude, longitude, radiusKm } = params;
    const qb = this.storeRepo.createQueryBuilder('s')
      .addSelect(
        `(
        6371 * acos(
          cos(radians(:lat)) * cos(radians(s.latitude)) * cos(radians(s.longitude) - radians(:lng)) +
          sin(radians(:lat)) * sin(radians(s.latitude))
        )
      )`,
        'distance_km',
      )
      .where('s.isActive = true')
      .setParameters({ lat: latitude, lng: longitude })
      .orderBy('distance_km', 'ASC');

    const rows = (await qb.getRawAndEntities()).entities as Store[];
    const raws = await qb.getRawMany<{ distance_km: number }>();
    const combined = rows.map((row, i) => ({ ...row, distance_km: Number(raws[i].distance_km) }));
    return combined.filter((r) => r.distance_km <= radiusKm);
  }
}


