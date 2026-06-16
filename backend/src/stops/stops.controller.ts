import { Controller, Get, Query } from '@nestjs/common';
import { StopsService } from './stops.service';

@Controller('api/stops')
export class StopsController {
  constructor(private readonly stopsService: StopsService) {}

  @Get()
  getAll(@Query('q') q?: string) {
    if (q) return this.stopsService.search(q);
    return this.stopsService.getAll();
  }
}
