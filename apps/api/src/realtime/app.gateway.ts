import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import type { Server, Socket } from 'socket.io';
import { getCorsOrigins } from '../config/cors';

/**
 * Phase 0 stub: proves Socket.IO is wired through the API so the tunnel can
 * carry WebSockets later. Real namespaces (teacher chat, support chat) land
 * in Phase 5 — see docs/PLAN.md sections 6 and 7.
 */
@WebSocketGateway({
  cors: {
    origin: getCorsOrigins(process.env.API_CORS_ORIGINS),
    credentials: true,
  },
})
export class AppGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(AppGateway.name);

  @WebSocketServer()
  server!: Server;

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }
}
