import { Router } from 'express';
import { usersRouter } from './users';
import { customersRouter } from './customers';
import { brandsRouter } from './brands';
import { categoriesRouter } from './categories';
import { productsRouter } from './products';
import { storesRouter } from './stores';
import { cartRouter } from './cart';
import { ordersRouter } from './orders';
import { paymentsRouter } from './payments';
import { contactRouter } from './contact';

export const router = Router();

router.get('/', (_req, res) => {
  res.json({ message: 'API ready' });
});

router.use('/users', usersRouter);
router.use('/customers', customersRouter);
router.use('/brands', brandsRouter);
router.use('/categories', categoriesRouter);
router.use('/products', productsRouter);
router.use('/stores', storesRouter);
router.use('/cart', cartRouter);
router.use('/orders', ordersRouter);
router.use('/payments', paymentsRouter);
router.use('/contact', contactRouter);


