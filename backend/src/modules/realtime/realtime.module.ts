import { Module } from '@nestjs/common';
import { RealtimeGateway } from './realtime.gateway';
import { MessagesModule } from '../messages/messages.module';
import { AiModule } from '../ai/ai.module';

@Module({
  imports: [MessagesModule, AiModule],
  providers: [RealtimeGateway],
  exports: [RealtimeGateway],
})
export class RealtimeModule {}
