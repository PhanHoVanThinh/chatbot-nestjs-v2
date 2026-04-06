import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { Tag } from '../../tags/entities/tag.entity';

@Entity('contacts')
export class Contact {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  organization_id!: string;

  @Column()
  name!: string;

  @Column({ nullable: true })
  email?: string;

  @Column({ nullable: true })
  phone?: string;

  @ManyToMany(() => Tag, (tag) => tag.contacts, { eager: true })
  @JoinTable({
    name: 'contact_tags',
    joinColumn: { name: 'contact_id' },
    inverseJoinColumn: { name: 'tag_id' },
  })
  tags!: Tag[];

  @CreateDateColumn()
  created_at!: Date;
}
