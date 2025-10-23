import { razorpay, verifyRazorpaySignature, verifyWebhookSignature } from '../utils/razorpay';
import { OrderService } from './orderService';
import { ApiError } from '../middleware/errorHandler';

export class PaymentService {
  private readonly orderService = new OrderService();

  async createRazorpayOrder(orderId: string): Promise<{ id: string; amount: number; currency: string }> {
    const order = await this.orderService.getById(orderId);
    const amountPaise = Math.round(Number(order.totalAmount) * 100);
    const rpOrder = await razorpay.orders.create({ amount: amountPaise, currency: 'INR', receipt: order.orderNumber });
    await this.orderService.setPaymentPending(orderId, rpOrder.id);
    return { id: rpOrder.id, amount: rpOrder.amount, currency: rpOrder.currency } as any;
  }

  async verifyPayment(orderId: string, paymentId: string, signature: string): Promise<void> {
    const order = await this.orderService.getById(orderId);
    if (!order.razorpayOrderId) throw new ApiError(400, 'Razorpay order not created');
    const ok = verifyRazorpaySignature(order.razorpayOrderId, paymentId, signature);
    if (!ok) throw new ApiError(400, 'Invalid payment signature');
    await this.orderService.setPaid(orderId, paymentId, signature);
  }

  async handleWebhook(payload: string, signature: string): Promise<void> {
    const ok = verifyWebhookSignature(payload, signature);
    if (!ok) throw new ApiError(400, 'Invalid webhook signature');
    // In a real app, parse payload and update order status accordingly
  }

  async fetchPayment(paymentId: string): Promise<unknown> {
    return razorpay.payments.fetch(paymentId);
  }
}


