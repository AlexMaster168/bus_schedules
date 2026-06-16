import { Module } from '@nestjs/common';
import { RoutesModule } from './routes/routes.module';
import { VehiclesModule } from './vehicles/vehicles.module';
import { EtaModule } from './eta/eta.module';
import { StopsModule } from './stops/stops.module';

@Module({
  imports: [RoutesModule, VehiclesModule, EtaModule, StopsModule],
})
export class AppModule {}
