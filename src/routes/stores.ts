import { Router } from 'express';
import Joi from 'joi';
import { validate } from '../middleware/validate';
import { requireAuth } from '../middleware/auth';
import { UserRole } from '../types/enums';
import { addProductToStore, createStore, getStoreById, listStores, nearbyStores } from '../controllers/storesController';
import { asyncHandler } from '../middleware/asyncHandler';

export const storesRouter = Router();

const createSchema = {
  body: Joi.object({
    code: Joi.string().required(),
    name: Joi.string().required(),
    contact: Joi.string().allow(null, '').optional(),
    street: Joi.string().required(),
    city: Joi.string().required(),
    state: Joi.string().required(),
    country: Joi.string().required(),
    postalCode: Joi.string().required(),
    latitude: Joi.number().required(),
    longitude: Joi.number().required(),
    isActive: Joi.boolean().optional(),
  }),
};

const addProductSchema = {
  body: Joi.object({
    productId: Joi.string().uuid().required(),
    stock: Joi.number().integer().min(0).required(),
    priceOverride: Joi.number().positive().allow(null).optional(),
  }),
};

const listSchema = { query: Joi.object({ page: Joi.number().min(1).optional(), limit: Joi.number().min(1).max(100).optional() }) };
const nearbySchema = { query: Joi.object({ latitude: Joi.number().required(), longitude: Joi.number().required(), radiusKm: Joi.number().positive().optional() }) };

storesRouter.post('/', requireAuth('user', [UserRole.ADMIN]), validate(createSchema), asyncHandler(createStore));
storesRouter.get('/', validate(listSchema), asyncHandler(listStores));
storesRouter.get('/:id', asyncHandler(getStoreById));
storesRouter.post('/:id/products', requireAuth('user', [UserRole.ADMIN]), validate(addProductSchema), asyncHandler(addProductToStore));
storesRouter.get('/nearby', validate(nearbySchema), asyncHandler(nearbyStores));


