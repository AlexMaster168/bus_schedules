import { Controller, Get, Param, Query } from '@nestjs/common';
import { RoutesService } from './routes.service';
import { TransportType } from '../data/odessa-routes';

@Controller('api/routes')
export class RoutesController {
  constructor(private readonly routesService: RoutesService) {}

  @Get()
  getAll(@Query('type') type?: TransportType) {
    if (type) {
      return this.routesService.getByType(type);
    }
    return this.routesService.getAll();
  }

  @Get(':id')
  getById(@Param('id') id: string) {
    return this.routesService.getById(id);
  }
}
