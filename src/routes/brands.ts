import { Router } from 'express';
import Joi from 'joi';
import { validate } from '../middleware/validate';
import { createBrand, getBrandById, listBrands } from '../controllers/brandsController';
import { asyncHandler } from '../middleware/asyncHandler';
import { requireAuth } from '../middleware/auth';
import { UserRole } from '../types/enums';

export const brandsRouter = Router();

const createSchema = {
  body: Joi.object({
    name: Joi.string().required(),
    description: Joi.string().allow(null, '').optional(),
    logo: Joi.string().uri().allow(null, '').optional(),
    isActive: Joi.boolean().optional(),
  }),
};

brandsRouter.post('/', requireAuth('user', [UserRole.ADMIN]), validate(createSchema), asyncHandler(createBrand));
brandsRouter.get('/', asyncHandler(listBrands));
brandsRouter.get('/:id', asyncHandler(getBrandById));


