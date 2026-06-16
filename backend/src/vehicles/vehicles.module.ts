import { Module } from '@nestjs/common';
import { VehiclesService } from './vehicles.service';
import { VehiclesGateway } from './vehicles.gateway';
import { RoutesModule } from '../routes/routes.module';

@Module({
  imports: [RoutesModule],
  providers: [VehiclesService, VehiclesGateway],
  exports: [VehiclesService],
})
export class VehiclesModule {}
