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

interface ChatPayload {
  conversation_id: string;
  content: string;
  org_id: string;
}

@WebSocketGateway({
  cors: { origin: '*' },
  namespace: 'chat',
})
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(RealtimeGateway.name);

  constructor(
    private messagesService: MessagesService,
    private aiService: AiService,
  ) {}

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  /**
   * Join a conversation room
   */
  @SubscribeMessage('join')
  handleJoin(@MessageBody() data: { conversation_id: string }, @ConnectedSocket() client: Socket) {
    client.join(data.conversation_id);
    return { event: 'joined', data: { conversation_id: data.conversation_id } };
  }

  /**
   * Customer sends a message → save + trigger AI reply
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
   * Emit message from REST API to connected clients
   */
  broadcastMessage(conversation_id: string, message: any) {
    this.server.to(conversation_id).emit('message', message);
  }
}
