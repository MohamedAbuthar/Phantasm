import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  ManyToMany,
  JoinTable,
  Index,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Brand } from './Brand';
import { Category } from './Category';
import { ProductStatus } from '../types/enums';

@Entity({ name: 'products' })
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 100, unique: true })
  sku!: string;

  @Column({ type: 'varchar', length: 255 })
  name!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ type: 'numeric', precision: 12, scale: 2 })
  price!: string; // stored as string by TypeORM for numeric

  @Column({ type: 'enum', enum: ProductStatus, default: ProductStatus.ACTIVE })
  status!: ProductStatus;

  @Column({ type: 'jsonb', default: [] })
  images!: string[];

  @Column({ type: 'int', default: 0 })
  stock!: number;

  @ManyToOne(() => Brand, (b) => b.products, { onDelete: 'RESTRICT' })
  brand!: Brand;

  @ManyToMany(() => Category, (c) => c.products, { cascade: false })
  @JoinTable({ name: 'product_categories' })
  categories!: Category[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}


