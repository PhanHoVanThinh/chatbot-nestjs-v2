import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('sessions')
export class Session {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  user_id!: string;

  @Column()
  refresh_token!: string;

  @Column()
  expires_at!: Date;

  @CreateDateColumn()
  created_at!: Date;
}
