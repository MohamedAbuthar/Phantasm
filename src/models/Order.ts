import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';
import { Customer } from './Customer';
import { User } from './User';
import { OrderStatus } from '../types/enums';
import { OrderItem } from './OrderItem';

@Entity({ name: 'orders' })
export class Order {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 50, unique: true })
  orderNumber!: string;

  @Column({ type: 'enum', enum: OrderStatus, default: OrderStatus.CREATED })
  status!: OrderStatus;

  @Column({ type: 'numeric', precision: 12, scale: 2, default: 0 })
  totalAmount!: string;

  @Column({ type: 'int', default: 0 })
  itemsCount!: number;

  @Column({ type: 'jsonb', nullable: true })
  shippingAddress!: unknown | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  razorpayOrderId!: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  razorpayPaymentId!: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  razorpaySignature!: string | null;

  @ManyToOne(() => Customer, (c) => c.orders, { onDelete: 'SET NULL' })
  customer!: Customer | null;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  createdBy!: User | null;

  @OneToMany(() => OrderItem, (oi) => oi.order)
  items?: OrderItem[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}


