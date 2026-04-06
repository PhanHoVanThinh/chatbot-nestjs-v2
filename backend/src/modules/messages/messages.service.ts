import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Message, SenderType } from './entities/message.entity';

@Injectable()
export class MessagesService {
  constructor(
    @InjectRepository(Message)
    private msgRepo: Repository<Message>,
  ) {}

  async create(
    conversation_id: string,
    content: string,
    sender_type: SenderType = 'customer',
  ) {
    return this.msgRepo.save({ conversation_id, content, sender_type });
  }

  async findAll(conversation_id: string) {
    return this.msgRepo.find({
      where: { conversation_id },
      order: { created_at: 'ASC' },
    });
  }
}
