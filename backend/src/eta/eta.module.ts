import { Module } from '@nestjs/common';
import { EtaController } from './eta.controller';
import { EtaService } from './eta.service';
import { RoutesModule } from '../routes/routes.module';
import { VehiclesModule } from '../vehicles/vehicles.module';

@Module({
  imports: [RoutesModule, VehiclesModule],
  controllers: [EtaController],
  providers: [EtaService],
})
export class EtaModule {}
