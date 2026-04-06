import { Entity, PrimaryGeneratedColumn, Column, ManyToMany } from 'typeorm';
import { Contact } from '../../contacts/entities/contact.entity';

@Entity('tags')
export class Tag {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  organization_id!: string;

  @Column()
  name!: string;

  @ManyToMany(() => Contact, (contact) => contact.tags)
  contacts!: Contact[];
}
