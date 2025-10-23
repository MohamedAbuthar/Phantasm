import { Router } from 'express';
import Joi from 'joi';
import { validate } from '../middleware/validate';
import { contact } from '../controllers/contactController';

export const contactRouter = Router();

const schema = { body: Joi.object({ name: Joi.string().required(), email: Joi.string().email().required(), message: Joi.string().required() }) };

contactRouter.post('/', validate(schema), (req, res) => void contact(req, res));


