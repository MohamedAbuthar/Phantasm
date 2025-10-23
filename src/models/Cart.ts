import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Customer } from './Customer';
import { CartItem } from './CartItem';

@Entity({ name: 'carts' })
export class Cart {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => Customer, (c) => c.carts, { onDelete: 'CASCADE' })
  customer!: Customer;

  @OneToMany(() => CartItem, (ci) => ci.cart)
  items?: CartItem[];

  @Column({ type: 'numeric', precision: 12, scale: 2, default: 0 })
  totalAmount!: string;

  @Column({ type: 'int', default: 0 })
  totalItems!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}


