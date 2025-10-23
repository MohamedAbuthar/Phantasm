import { Entity, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { Product } from './Product';
import { Category } from './Category';

@Entity({ name: 'product_categories' })
@Unique(['product', 'category'])
export class ProductCategory {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => Product, { onDelete: 'CASCADE' })
  product!: Product;

  @ManyToOne(() => Category, { onDelete: 'CASCADE' })
  category!: Category;
}


