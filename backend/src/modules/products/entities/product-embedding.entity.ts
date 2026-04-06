import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Product } from './product.entity';

@Entity('product_embeddings')
export class ProductEmbedding {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  product_id!: string;

  // Store as simple float array (pgvector requires extension)
  @Column('float4', { array: true, nullable: true })
  embedding?: number[];

  @Column('text')
  content!: string;

  @ManyToOne(() => Product, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product!: Product;
}
