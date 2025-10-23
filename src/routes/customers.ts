import { Router } from 'express';
import Joi from 'joi';
import { validate } from '../middleware/validate';
import { getCustomerProfile, loginCustomer, registerCustomer, updateCustomerAddress } from '../controllers/customersController';
import { asyncHandler } from '../middleware/asyncHandler';
import { requireAuth } from '../middleware/auth';

export const customersRouter = Router();

const registerSchema = {
  body: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(8).required(),
    firstName: Joi.string().required(),
    lastName: Joi.string().required(),
    phone: Joi.string().optional(),
    address: Joi.object({
      street: Joi.string().required(),
      city: Joi.string().required(),
      state: Joi.string().required(),
      country: Joi.string().required(),
      postalCode: Joi.string().required(),
      latitude: Joi.number().optional(),
      longitude: Joi.number().optional(),
    }).optional(),
  }),
};

const loginSchema = {
  body: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  }),
};

const addressSchema = {
  body: Joi.object({
    street: Joi.string().required(),
    city: Joi.string().required(),
    state: Joi.string().required(),
    country: Joi.string().required(),
    postalCode: Joi.string().required(),
    latitude: Joi.number().allow(null).optional(),
    longitude: Joi.number().allow(null).optional(),
  }),
};

customersRouter.post('/register', validate(registerSchema), asyncHandler(registerCustomer));
customersRouter.post('/login', validate(loginSchema), asyncHandler(loginCustomer));
customersRouter.get('/:id/profile', requireAuth('customer'), asyncHandler(getCustomerProfile));
customersRouter.put('/:id/address', requireAuth('customer'), validate(addressSchema), asyncHandler(updateCustomerAddress));


