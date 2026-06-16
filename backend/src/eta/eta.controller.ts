import { Controller, Get, Query } from '@nestjs/common';
import { EtaService } from './eta.service';

@Controller('api/eta')
export class EtaController {
  constructor(private readonly etaService: EtaService) {}

  @Get()
  getETA(@Query('stop') stop: string) {
    if (!stop) return [];
    return this.etaService.getETA(stop);
  }

  @Get('stops')
  getAllStops() {
    return this.etaService.getAllStops();
  }
}
