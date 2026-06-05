import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { MessageService } from './message.service';
import { Injectable, UnauthorizedException } from '@nestjs/common';

interface AuthenticatedSocket extends Socket {
  userId: string;
  userRole: string;
}

@WebSocketGateway({
  cors: { origin: '*' },
})
@Injectable()
export class MessageGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  constructor(
    private readonly jwtService: JwtService,
    private readonly messageService: MessageService,
  ) {}

  async handleConnection(client: AuthenticatedSocket) {
    try {
      const token = client.handshake.auth.token;
      if (!token) {
        throw new UnauthorizedException('Missing token');
      }

      const payload = this.jwtService.verify(token);
      client.userId = payload.sub;
      client.userRole = payload.role;

      client.join('messages');
      client.emit('connected', { message: 'Connected to message channel' });
    } catch (err) {
      client.disconnect();
    }
  }

  handleDisconnect(client: AuthenticatedSocket) {
    if (client.userId) {
      this.server.to('messages').emit('userLeft', { userId: client.userId });
    }
  }

  @SubscribeMessage('sendMessage')
  async handleSendMessage(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { contenu: string; type?: string; duration?: number },
  ) {
    const authenticatedClient = client;

    if (!authenticatedClient.userId) {
      client.disconnect();
      return { event: 'error', data: { message: 'Non autorisé' } };
    }

    const message = await this.messageService.create(
      {
        contenu: data.contenu,
        type: data.type || 'TEXTE',
        duration: data.duration,
      },
      authenticatedClient.userId,
      authenticatedClient.userRole,
    );

    this.server.to('messages').emit('newMessage', message);

    return { event: 'messageSent', data: message };
  }

  @SubscribeMessage('getHistory')
  async handleGetHistory(@ConnectedSocket() client: AuthenticatedSocket) {
    const authenticatedClient = client;

    if (!authenticatedClient.userId) {
      client.disconnect();
      return { event: 'error', data: { message: 'Non autorisé' } };
    }

    const messages = await this.messageService.findAll();
    return { event: 'messageHistory', data: messages };
  }
}
