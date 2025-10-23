import { Router } from 'express';
import Joi from 'joi';
import { validate } from '../middleware/validate';
import { requireAuth } from '../middleware/auth';
import { addItem, clearCart, getCart, removeItem, updateItem } from '../controllers/cartController';
import { asyncHandler } from '../middleware/asyncHandler';
import { requireCustomerParamMatch } from '../middleware/ownership';

export const cartRouter = Router();

const addSchema = { body: Joi.object({ productId: Joi.string().uuid().required(), quantity: Joi.number().integer().min(1).required(), storeId: Joi.string().uuid().allow(null).optional() }) };
const updateSchema = { body: Joi.object({ quantity: Joi.number().integer().min(0).required() }) };

cartRouter.get('/:customerId', requireAuth('customer'), requireCustomerParamMatch('customerId'), asyncHandler(getCart));
cartRouter.post('/:customerId/items', requireAuth('customer'), requireCustomerParamMatch('customerId'), validate(addSchema), asyncHandler(addItem));
cartRouter.put('/:customerId/items/:id', requireAuth('customer'), requireCustomerParamMatch('customerId'), validate(updateSchema), asyncHandler(updateItem));
cartRouter.delete('/:customerId/items/:id', requireAuth('customer'), requireCustomerParamMatch('customerId'), asyncHandler(removeItem));
cartRouter.delete('/:customerId', requireAuth('customer'), requireCustomerParamMatch('customerId'), asyncHandler(clearCart));


