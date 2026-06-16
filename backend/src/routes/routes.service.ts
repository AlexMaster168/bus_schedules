import { Injectable } from '@nestjs/common';
import { ODESSA_ROUTES, RouteDefinition, TransportType } from '../data/odessa-routes';

@Injectable()
export class RoutesService {
  getAll(): RouteDefinition[] {
    return ODESSA_ROUTES;
  }

  getById(id: string): RouteDefinition | undefined {
    return ODESSA_ROUTES.find((r) => r.id === id);
  }

  getByType(type: TransportType): RouteDefinition[] {
    return ODESSA_ROUTES.filter((r) => r.type === type);
  }
}
