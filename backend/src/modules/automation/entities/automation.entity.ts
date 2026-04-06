import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('automations')
export class Automation {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  organization_id!: string;

  @Column()
  name!: string;

  // e.g. "message_received", "contact_created"
  @Column()
  trigger!: string;

  // e.g. { type: "send_message", template: "..." }
  @Column('jsonb')
  action!: Record<string, any>;

  @Column({ default: true })
  is_active!: boolean;

  @CreateDateColumn()
  created_at!: Date;
}
