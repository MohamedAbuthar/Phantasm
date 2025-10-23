import 'reflect-metadata';
import { DataSource } from 'typeorm';
import dotenv from 'dotenv';
dotenv.config();

import { User } from '../models/User';
import { Brand } from '../models/Brand';
import { Cart } from '../models/Cart';
import { CartItem } from '../models/CartItem';
import { Category } from '../models/Category';
import { Customer } from '../models/Customer';
import { CustomerAddress } from '../models/CustomerAddress';
import { Order } from '../models/Order';
import { OrderItem } from '../models/OrderItem';
import { Product } from '../models/Product';
import { ProductCategory } from '../models/ProductCategory';
import { Store } from '../models/Store';
import { StoreProduct } from '../models/StoreProduct';


const isProd = process.env.NODE_ENV === 'production';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 5432),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  synchronize: false,
  logging: !isProd,
  entities: [
    User,
    Customer,
    CustomerAddress,
    Brand,
    Category,
    Product,
    ProductCategory,
    Store,
    StoreProduct,
    Cart,
    CartItem,
    Order,
    OrderItem,
  ],
  migrations: ['dist/migrations/*.js'],
});


