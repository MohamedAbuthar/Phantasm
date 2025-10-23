import { Router } from 'express';
import Joi from 'joi';
import { validate } from '../middleware/validate';
import { requireAuth } from '../middleware/auth';
import { UserRole } from '../types/enums';
import { createProduct, getProductById, listProducts, listProductsByCategory } from '../controllers/productsController';
import { asyncHandler } from '../middleware/asyncHandler';

export const productsRouter = Router();

const createSchema = {
  body: Joi.object({
    sku: Joi.string().required(),
    name: Joi.string().required(),
    description: Joi.string().allow('', null).optional(),
    price: Joi.number().positive().required(),
    status: Joi.string().valid('active', 'inactive', 'out_of_stock').optional(),
    images: Joi.array().items(Joi.string().uri()).optional(),
    stock: Joi.number().integer().min(0).optional(),
    brandId: Joi.string().uuid().required(),
    categoryIds: Joi.array().items(Joi.string().uuid()).min(1).required(),
  }),
};

const listSchema = {
  query: Joi.object({
    page: Joi.number().min(1).optional(),
    limit: Joi.number().min(1).max(100).optional(),
    search: Joi.string().optional(),
    brandId: Joi.string().uuid().optional(),
    categoryId: Joi.string().uuid().optional(),
  }),
};

productsRouter.post('/', requireAuth('user', [UserRole.ADMIN]), validate(createSchema), asyncHandler(createProduct));
productsRouter.get('/', validate(listSchema), asyncHandler(listProducts));
productsRouter.get('/:id', asyncHandler(getProductById));
productsRouter.get('/category/:id', validate({ query: listSchema.query }), asyncHandler(listProductsByCategory));


