import { Router } from 'express';
import Joi from 'joi';
import { validate } from '../middleware/validate';
import { requireAuth } from '../middleware/auth';
import { UserRole } from '../types/enums';
import { getUserById, listUsers, loginUser, registerUser } from '../controllers/usersController';
import { asyncHandler } from '../middleware/asyncHandler';

export const usersRouter = Router();

const registerSchema = {
  body: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(8).required(),
    firstName: Joi.string().required(),
    lastName: Joi.string().required(),
    role: Joi.string().valid(...Object.values(UserRole)).optional(),
  }),
};

const loginSchema = {
  body: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  }),
};

usersRouter.post('/register', validate(registerSchema), asyncHandler(registerUser));
usersRouter.post('/login', validate(loginSchema), asyncHandler(loginUser));
usersRouter.get('/', requireAuth('user', [UserRole.ADMIN]), asyncHandler(listUsers));
usersRouter.get('/:id', requireAuth('user', [UserRole.ADMIN]), asyncHandler(getUserById));


