import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('auth_providers')
export class AuthProvider {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  user_id!: string;

  @Column()
  provider!: string; // google | facebook | local

  @Column()
  provider_id!: string;

  @CreateDateColumn()
  created_at!: Date;
}
