import { Repository } from 'typeorm';
import { AppDataSource } from '../config/data-source';
import { Order } from '../models/Order';
import { OrderItem } from '../models/OrderItem';
import { Cart } from '../models/Cart';
import { CartItem } from '../models/CartItem';
import { Customer } from '../models/Customer';
import { Product } from '../models/Product';
import { ApiError } from '../middleware/errorHandler';
import { OrderStatus } from '../types/enums';
import { v4 as uuid } from 'uuid';

export class OrderService {
  private readonly orderRepo: Repository<Order>;
  private readonly orderItemRepo: Repository<OrderItem>;
  private readonly cartRepo: Repository<Cart>;
  private readonly cartItemRepo: Repository<CartItem>;
  private readonly productRepo: Repository<Product>;
  private readonly customerRepo: Repository<Customer>;

  constructor() {
    this.orderRepo = AppDataSource.getRepository(Order);
    this.orderItemRepo = AppDataSource.getRepository(OrderItem);
    this.cartRepo = AppDataSource.getRepository(Cart);
    this.cartItemRepo = AppDataSource.getRepository(CartItem);
    this.productRepo = AppDataSource.getRepository(Product);
    this.customerRepo = AppDataSource.getRepository(Customer);
  }

  async createFromCart(customerId: string, shippingAddress?: unknown): Promise<Order> {
    const customer = await this.customerRepo.findOne({ where: { id: customerId } });
    if (!customer) throw new ApiError(404, 'Customer not found');
    const cart = await this.cartRepo.findOne({ where: { customer: { id: customerId } }, relations: { items: { product: true } } });
    if (!cart || !cart.items || cart.items.length === 0) throw new ApiError(400, 'Cart is empty');

    // Check stock
    for (const item of cart.items) {
      if (item.product.stock < item.quantity) throw new ApiError(400, `Insufficient stock for product ${item.product.name}`);
    }

    const order = this.orderRepo.create({
      orderNumber: uuid().split('-')[0].toUpperCase(),
      status: OrderStatus.CREATED,
      totalAmount: cart.totalAmount,
      itemsCount: cart.totalItems,
      shippingAddress: shippingAddress ?? null,
      customer,
      createdBy: null,
    });
    const savedOrder = await this.orderRepo.save(order);

    for (const ci of cart.items) {
      const oi = this.orderItemRepo.create({
        order: savedOrder,
        product: ci.product,
        quantity: ci.quantity,
        price: ci.price,
        totalPrice: (Number(ci.price) * ci.quantity).toFixed(2),
      });
      await this.orderItemRepo.save(oi);
      // decrement stock
      ci.product.stock -= ci.quantity;
      await this.productRepo.save(ci.product);
    }

    // clear cart
    await this.cartItemRepo.delete({ cart: { id: cart.id } as any });
    cart.totalAmount = '0.00';
    cart.totalItems = 0;
    await this.cartRepo.save(cart);

    return savedOrder;
  }

  async listForCustomer(customerId: string, page: number, limit: number): Promise<{ data: Order[]; total: number }> {
    const [data, total] = await this.orderRepo.findAndCount({
      where: { customer: { id: customerId } },
      relations: { items: true },
      order: { createdAt: 'DESC' },
      take: limit,
      skip: (page - 1) * limit,
    });
    return { data, total };
  }

  async getById(id: string): Promise<Order> {
    const order = await this.orderRepo.findOne({ where: { id }, relations: { items: true, customer: true } });
    if (!order) throw new ApiError(404, 'Order not found');
    return order;
  }

  async adminList(page: number, limit: number): Promise<{ data: Order[]; total: number }> {
    const [data, total] = await this.orderRepo.findAndCount({
      relations: { customer: true },
      order: { createdAt: 'DESC' },
      take: limit,
      skip: (page - 1) * limit,
    });
    return { data, total };
  }

  async updateStatus(id: string, status: OrderStatus): Promise<Order> {
    const order = await this.getById(id);
    order.status = status;
    return this.orderRepo.save(order);
  }

  async setPaymentPending(id: string, razorpayOrderId: string): Promise<Order> {
    const order = await this.getById(id);
    order.status = OrderStatus.PAYMENT_PENDING;
    order.razorpayOrderId = razorpayOrderId;
    return this.orderRepo.save(order);
  }

  async setPaid(id: string, paymentId: string, signature: string): Promise<Order> {
    const order = await this.getById(id);
    order.status = OrderStatus.PAID;
    order.razorpayPaymentId = paymentId;
    order.razorpaySignature = signature;
    return this.orderRepo.save(order);
  }
}


