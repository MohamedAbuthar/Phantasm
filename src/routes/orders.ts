import { Router } from 'express';
import Joi from 'joi';
import { validate } from '../middleware/validate';
import { requireAuth } from '../middleware/auth';
import { createOrder, listCustomerOrders, getOrderById, updateOrderStatus, adminListOrders } from '../controllers/ordersController';
import { asyncHandler } from '../middleware/asyncHandler';
import { UserRole } from '../types/enums';
import { requireCustomerParamMatch } from '../middleware/ownership';

export const ordersRouter = Router();

const createSchema = { body: Joi.object({ shippingAddress: Joi.object().optional() }) };
const listSchema = { query: Joi.object({ page: Joi.number().min(1).optional(), limit: Joi.number().min(1).max(100).optional() }) };
const statusSchema = { body: Joi.object({ status: Joi.string().valid('CREATED','PAYMENT_PENDING','PAID','FAILED','CANCELLED','SHIPPED','DELIVERED').required() }) };

ordersRouter.post('/:customerId', requireAuth('customer'), requireCustomerParamMatch('customerId'), validate(createSchema), asyncHandler(createOrder));
ordersRouter.get('/:customerId', requireAuth('customer'), requireCustomerParamMatch('customerId'), validate(listSchema), asyncHandler(listCustomerOrders));
ordersRouter.get('/detail/:id', requireAuth('customer'), asyncHandler(getOrderById));
ordersRouter.put('/:id/status', requireAuth('user', [UserRole.ADMIN]), validate(statusSchema), asyncHandler(updateOrderStatus));
ordersRouter.get('/', requireAuth('user', [UserRole.ADMIN]), validate(listSchema), asyncHandler(adminListOrders));


