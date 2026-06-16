import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { VehiclesService } from './vehicles.service';

@WebSocketGateway({
  cors: {
    origin: ['http://localhost:3000', 'http://localhost:3001'],
    methods: ['GET', 'POST'],
  },
})
export class VehiclesGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private broadcastInterval: NodeJS.Timeout;

  constructor(private readonly vehiclesService: VehiclesService) {}

  afterInit() {
    this.broadcastInterval = setInterval(() => {
      const vehicles = this.vehiclesService.getAll();
      this.server.emit('vehicles:update', vehicles);
    }, 1000);
  }

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
    const vehicles = this.vehiclesService.getAll();
    client.emit('vehicles:update', vehicles);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('vehicles:getByRoute')
  handleGetByRoute(@MessageBody() routeId: string) {
    return this.vehiclesService.getByRoute(routeId);
  }

  @SubscribeMessage('vehicles:getByType')
  handleGetByType(@MessageBody() type: string) {
    return this.vehiclesService.getByType(type);
  }
}
