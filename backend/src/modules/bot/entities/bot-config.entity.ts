import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

export type AiModel = 'gemini' | 'openai';

@Entity('bot_configs')
export class BotConfig {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  organization_id!: string;

  @Column()
  name!: string;

  @Column('text', { nullable: true })
  prompt?: string;

  @Column({ default: 'gemini' })
  model!: AiModel;

  @Column({ default: true })
  is_active!: boolean;

  @CreateDateColumn()
  created_at!: Date;
}
