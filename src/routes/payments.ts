import { Router } from 'express';
import Joi from 'joi';
import { validate } from '../middleware/validate';
import { createRazorpay, getPayment, verifyPayment, webhook } from '../controllers/paymentsController';
import { asyncHandler } from '../middleware/asyncHandler';
import { requireAuth } from '../middleware/auth';
import { requireCustomerParamMatch } from '../middleware/ownership';

export const paymentsRouter = Router();

const verifySchema = { body: Joi.object({ paymentId: Joi.string().required(), signature: Joi.string().required() }) };

paymentsRouter.post('/:id/razorpay', requireAuth('customer'), requireCustomerParamMatch('id'), asyncHandler(createRazorpay));
paymentsRouter.post('/:id/verify', requireAuth('customer'), requireCustomerParamMatch('id'), validate(verifySchema), asyncHandler(verifyPayment));
paymentsRouter.post('/webhook', asyncHandler(webhook));
paymentsRouter.get('/:paymentId', requireAuth('customer'), asyncHandler(getPayment));


