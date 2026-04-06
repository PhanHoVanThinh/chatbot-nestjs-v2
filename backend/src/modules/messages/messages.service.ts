import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Message, SenderType } from './entities/message.entity';

/**
 * Service xử lý nghiệp vụ quản lý tin nhắn trong hội thoại.
 * Hỗ trợ lưu tin nhắn từ khách hàng, user hoặc bot.
 */
@Injectable()
export class MessagesService {
  constructor(
    @InjectRepository(Message)
    private msgRepo: Repository<Message>,
  ) {}

  /**
   * Tạo tin nhắn mới trong hội thoại.
   * @param conversation_id - ID hội thoại chứa tin nhắn
   * @param content - Nội dung tin nhắn
   * @param sender_type - Loại người gửi: 'customer' | 'user' | 'bot' (mặc định: 'customer')
   * @returns Tin nhắn vừa được lưu
   */
  async create(
    conversation_id: string,
    content: string,
    sender_type: SenderType = 'customer',
  ) {
    return this.msgRepo.save({ conversation_id, content, sender_type });
  }

  /**
   * Lấy toàn bộ tin nhắn trong một hội thoại, sắp xếp theo thứ tự thời gian tăng dần.
   * @param conversation_id - ID hội thoại cần lấy tin nhắn
   * @returns Mảng tin nhắn sắp xếp từ cũ đến mới
   */
  async findAll(conversation_id: string) {
    return this.msgRepo.find({
      where: { conversation_id },
      order: { created_at: 'ASC' },
    });
  }
}
