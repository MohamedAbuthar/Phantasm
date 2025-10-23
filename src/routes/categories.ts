import { Router } from 'express';
import Joi from 'joi';
import { validate } from '../middleware/validate';
import { createCategory, getCategoryById, listCategories } from '../controllers/categoriesController';
import { asyncHandler } from '../middleware/asyncHandler';
import { requireAuth } from '../middleware/auth';
import { UserRole } from '../types/enums';

export const categoriesRouter = Router();

const createSchema = {
  body: Joi.object({
    name: Joi.string().required(),
    description: Joi.string().allow(null, '').optional(),
    image: Joi.string().uri().allow(null, '').optional(),
    isActive: Joi.boolean().optional(),
  }),
};

categoriesRouter.post('/', requireAuth('user', [UserRole.ADMIN]), validate(createSchema), asyncHandler(createCategory));
categoriesRouter.get('/', asyncHandler(listCategories));
categoriesRouter.get('/:id', asyncHandler(getCategoryById));


