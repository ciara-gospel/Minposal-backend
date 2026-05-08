// src/messages/messages.module.ts
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Message, MessageSchema } from './schemas/message.schema';
import { MessagesService } from './messages.service';
import { MessagesController } from './messages.controller';


@Module({
  imports: [
    // On enregistre le schéma pour permettre l'injection du modèle dans le service
    MongooseModule.forFeature([
      { name: Message.name, schema: MessageSchema }
    ]),
  ],
  controllers: [MessagesController],
  providers: [MessagesService],
  exports: [MessagesService], // Exporté pour être utilisé par le Gateway (WebSockets) plus tard
})
export class MessagesModule {}