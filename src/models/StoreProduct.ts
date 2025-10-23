import { Entity, PrimaryGeneratedColumn, ManyToOne, Column, Unique } from 'typeorm';
import { Store } from './Store';
import { Product } from './Product';

@Entity({ name: 'store_products' })
@Unique(['store', 'product'])
export class StoreProduct {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => Store, (s) => s.storeProducts, { onDelete: 'CASCADE' })
  store!: Store;

  @ManyToOne(() => Product, { onDelete: 'CASCADE' })
  product!: Product;

  @Column({ type: 'int', default: 0 })
  stock!: number;

  @Column({ type: 'numeric', precision: 12, scale: 2, nullable: true })
  priceOverride!: string | null;
}


