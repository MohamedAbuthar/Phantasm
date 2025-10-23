import { Entity, PrimaryGeneratedColumn, ManyToOne, Column } from 'typeorm';
import { Cart } from './Cart';
import { Product } from './Product';
import { Store } from './Store';

@Entity({ name: 'cart_items' })
export class CartItem {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => Cart, (c) => c.items, { onDelete: 'CASCADE' })
  cart!: Cart;

  @ManyToOne(() => Product, { onDelete: 'RESTRICT' })
  product!: Product;

  @ManyToOne(() => Store, { nullable: true, onDelete: 'SET NULL' })
  store!: Store | null;

  @Column({ type: 'int', default: 1 })
  quantity!: number;

  @Column({ type: 'numeric', precision: 12, scale: 2 })
  price!: string; // snapshot
}


