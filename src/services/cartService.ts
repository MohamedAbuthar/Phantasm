import { Repository } from 'typeorm';
import { AppDataSource } from '../config/data-source';
import { Cart } from '../models/Cart';
import { CartItem } from '../models/CartItem';
import { Customer } from '../models/Customer';
import { Product } from '../models/Product';
import { Store } from '../models/Store';
import { StoreProduct } from '../models/StoreProduct';
import { ApiError } from '../middleware/errorHandler';

export class CartService {
  private readonly cartRepo: Repository<Cart>;
  private readonly cartItemRepo: Repository<CartItem>;
  private readonly customerRepo: Repository<Customer>;
  private readonly productRepo: Repository<Product>;
  private readonly storeRepo: Repository<Store>;
  private readonly storeProductRepo: Repository<StoreProduct>;

  constructor() {
    this.cartRepo = AppDataSource.getRepository(Cart);
    this.cartItemRepo = AppDataSource.getRepository(CartItem);
    this.customerRepo = AppDataSource.getRepository(Customer);
    this.productRepo = AppDataSource.getRepository(Product);
    this.storeRepo = AppDataSource.getRepository(Store);
    this.storeProductRepo = AppDataSource.getRepository(StoreProduct);
  }

  private async getOrCreateCart(customerId: string): Promise<Cart> {
    const customer = await this.customerRepo.findOne({ where: { id: customerId } });
    if (!customer) throw new ApiError(404, 'Customer not found');
    let cart = await this.cartRepo.findOne({ where: { customer: { id: customerId } }, relations: { items: { product: true, store: true } } });
    if (!cart) {
      cart = this.cartRepo.create({ customer, totalAmount: '0.00', totalItems: 0 });
      cart = await this.cartRepo.save(cart);
    }
    return cart;
  }

  async getCart(customerId: string): Promise<Cart> {
    return this.getOrCreateCart(customerId);
  }

  private async recomputeCartTotals(cartId: string): Promise<Cart> {
    const cart = await this.cartRepo.findOne({ where: { id: cartId }, relations: { items: true } });
    if (!cart) throw new ApiError(404, 'Cart not found');
    let totalAmount = 0;
    let totalItems = 0;
    for (const item of cart.items || []) {
      totalItems += item.quantity;
      totalAmount += Number(item.price) * item.quantity;
    }
    cart.totalAmount = totalAmount.toFixed(2);
    cart.totalItems = totalItems;
    return this.cartRepo.save(cart);
  }

  async addItem(customerId: string, input: { productId: string; quantity: number; storeId?: string | null }): Promise<Cart> {
    const cart = await this.getOrCreateCart(customerId);
    const product = await this.productRepo.findOne({ where: { id: input.productId } });
    if (!product) throw new ApiError(404, 'Product not found');
    let store: Store | null = null;
    let usePrice = Number(product.price);
    if (input.storeId) {
      store = await this.storeRepo.findOne({ where: { id: input.storeId } });
      if (!store) throw new ApiError(404, 'Store not found');
      const sp = await this.storeProductRepo.findOne({ where: { store: { id: store.id }, product: { id: product.id } } });
      if (!sp) throw new ApiError(400, 'Product not available in store');
      if (sp.stock < input.quantity) throw new ApiError(400, 'Insufficient store stock');
      if (sp.priceOverride) usePrice = Number(sp.priceOverride);
    } else {
      if (product.stock < input.quantity) throw new ApiError(400, 'Insufficient product stock');
    }

    let item = await this.cartItemRepo.findOne({ where: { cart: { id: cart.id }, product: { id: product.id }, store: store ? { id: store.id } : null as any } });
    if (!item) {
      item = this.cartItemRepo.create({ cart, product, store, quantity: input.quantity, price: usePrice.toFixed(2) });
    } else {
      item.quantity += input.quantity;
      item.price = usePrice.toFixed(2);
    }
    await this.cartItemRepo.save(item);
    return this.recomputeCartTotals(cart.id);
  }

  async updateItem(customerId: string, itemId: string, quantity: number): Promise<Cart> {
    const cart = await this.getOrCreateCart(customerId);
    const item = await this.cartItemRepo.findOne({ where: { id: itemId, cart: { id: cart.id } }, relations: { product: true, store: true } });
    if (!item) throw new ApiError(404, 'Cart item not found');
    if (quantity <= 0) {
      await this.cartItemRepo.remove(item);
      return this.recomputeCartTotals(cart.id);
    }
    // validate stock
    if (item.store) {
      const sp = await this.storeProductRepo.findOne({ where: { store: { id: item.store.id }, product: { id: item.product.id } } });
      if (!sp || sp.stock < quantity) throw new ApiError(400, 'Insufficient store stock');
      item.price = (sp.priceOverride ? Number(sp.priceOverride) : Number(item.product.price)).toFixed(2);
    } else {
      if (item.product.stock < quantity) throw new ApiError(400, 'Insufficient product stock');
      item.price = Number(item.product.price).toFixed(2);
    }
    item.quantity = quantity;
    await this.cartItemRepo.save(item);
    return this.recomputeCartTotals(cart.id);
  }

  async removeItem(customerId: string, itemId: string): Promise<Cart> {
    const cart = await this.getOrCreateCart(customerId);
    const item = await this.cartItemRepo.findOne({ where: { id: itemId, cart: { id: cart.id } } });
    if (!item) throw new ApiError(404, 'Cart item not found');
    await this.cartItemRepo.remove(item);
    return this.recomputeCartTotals(cart.id);
  }

  async clearCart(customerId: string): Promise<Cart> {
    const cart = await this.getOrCreateCart(customerId);
    await this.cartItemRepo.delete({ cart: { id: cart.id } as any });
    cart.totalAmount = '0.00';
    cart.totalItems = 0;
    return this.cartRepo.save(cart);
  }
}


