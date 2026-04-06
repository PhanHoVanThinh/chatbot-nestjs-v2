import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { MessagesService } from '../messages/messages.service';
import { AiService } from '../ai/ai.service';

/**
 * Interface mô tả payload khi client gửi tin nhắn qua WebSocket.
 */
interface ChatPayload {
  conversation_id: string;
  content: string;
  org_id: string;
}

/**
 * WebSocket Gateway xử lý kết nối realtime cho tính năng chat.
 * Namespace: /chat — client kết nối qua socket.io với namespace này.
 * Hỗ trợ các sự kiện: join (vào phòng), message (gửi tin nhắn).
 * Khi nhận tin nhắn từ khách, tự động gọi AI để tạo phản hồi.
 */
@WebSocketGateway({
  cors: { origin: '*' },
  namespace: 'chat',
})
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
  /** Instance của Socket.IO Server để broadcast sự kiện */
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(RealtimeGateway.name);

  /**
   * Khởi tạo gateway với các dependency cần thiết.
   * @param messagesService - Service lưu tin nhắn vào database
   * @param aiService - Service AI để tạo phản hồi tự động
   */
  constructor(
    private messagesService: MessagesService,
    private aiService: AiService,
  ) {}

  /**
   * Xử lý khi client kết nối WebSocket thành công.
   * @param client - Socket instance của client vừa kết nối
   */
  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  /**
   * Xử lý khi client ngắt kết nối WebSocket.
   * @param client - Socket instance của client vừa ngắt kết nối
   */
  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  /**
   * Xử lý sự kiện 'join': client tham gia vào phòng chat của hội thoại.
   * Sau khi join, client sẽ nhận được tất cả tin nhắn broadcast trong phòng đó.
   * @param data - Object chứa conversation_id của phòng cần join
   * @param client - Socket instance của client
   * @returns Xác nhận đã join thành công
   */
  @SubscribeMessage('join')
  handleJoin(@MessageBody() data: { conversation_id: string }, @ConnectedSocket() client: Socket) {
    client.join(data.conversation_id);
    return { event: 'joined', data: { conversation_id: data.conversation_id } };
  }

  /**
   * Xử lý sự kiện 'message': client gửi tin nhắn trong hội thoại.
   * Quy trình:
   * 1. Lưu tin nhắn của khách vào database
   * 2. Broadcast tin nhắn đến tất cả client trong phòng
   * 3. Gọi AI để tạo phản hồi tự động
   * 4. Lưu và broadcast phản hồi của bot
   * @param payload - Dữ liệu tin nhắn gồm conversation_id, content và org_id
   * @param client - Socket instance của client gửi tin
   */
  @SubscribeMessage('message')
  async handleMessage(@MessageBody() payload: ChatPayload, @ConnectedSocket() client: Socket) {
    // Save customer message
    const msg = await this.messagesService.create(
      payload.conversation_id,
      payload.content,
      'customer',
    );

    // Broadcast to room
    this.server.to(payload.conversation_id).emit('message', msg);

    // AI auto-reply
    try {
      const reply = await this.aiService.chat(payload.content, payload.org_id);
      const botMsg = await this.messagesService.create(
        payload.conversation_id,
        reply,
        'bot',
      );
      this.server.to(payload.conversation_id).emit('message', botMsg);
    } catch (err) {
      this.logger.error('AI reply failed', err);
    }
  }

  /**
   * Broadcast tin nhắn đến tất cả client trong phòng chat từ REST API.
   * Được gọi khi có tin nhắn mới cần đẩy realtime đến các client đang kết nối.
   * @param conversation_id - ID phòng chat cần broadcast
   * @param message - Nội dung tin nhắn cần gửi
   */
  broadcastMessage(conversation_id: string, message: any) {
    this.server.to(conversation_id).emit('message', message);
  }
}
