import { Injectable } from '@nestjs/common';
import { RoutesService } from '../routes/routes.service';
import { VehiclesService, VehicleState } from '../vehicles/vehicles.service';
import { RouteDefinition } from '../data/odessa-routes';

export interface ETA {
  routeId: string;
  routeNumber: string;
  type: string;
  color: string;
  routeName: string;
  stopName: string;
  minutes: number;
  distance: number;
  direction: string;
  vehicleId: string;
}

@Injectable()
export class EtaService {
  constructor(
    private readonly routesService: RoutesService,
    private readonly vehiclesService: VehiclesService,
  ) {}

  getETA(stopQuery: string): ETA[] {
    const routes = this.routesService.getAll();
    const vehicles = this.vehiclesService.getAll();
    const results: ETA[] = [];
    const query = stopQuery.toLowerCase();

    for (const route of routes) {
      const stopIdx = route.stops.findIndex(
        (s) => s.name.toLowerCase().includes(query),
      );
      if (stopIdx === -1) continue;

      const stop = route.stops[stopIdx];
      const stopProgress = stopIdx / Math.max(route.stops.length - 1, 1);
      const routeVehicles = vehicles.filter((v) => v.routeId === route.id);

      for (const vehicle of routeVehicles) {
        let distProgress: number;
        let directionLabel: string;

        if (vehicle.direction === 1) {
          if (vehicle.progress <= stopProgress) {
            distProgress = stopProgress - vehicle.progress;
            directionLabel = 'до зупинки';
          } else {
            distProgress = (1 - vehicle.progress) + stopProgress;
            directionLabel = 'через кільце';
          }
        } else {
          if (vehicle.progress >= stopProgress) {
            distProgress = vehicle.progress - stopProgress;
            directionLabel = 'до зупинки';
          } else {
            distProgress = vehicle.progress + (1 - stopProgress);
            directionLabel = 'через кільце';
          }
        }

        const avgSpeed = vehicle.speed * 2;
        const estimatedTicks = distProgress / avgSpeed;
        const minutes = Math.round((estimatedTicks * 0.5) / 60 * 10) / 10;
        const distance = Math.round(distProgress * 11100);

        if (minutes > 0 && minutes < 120) {
          results.push({
            routeId: route.id,
            routeNumber: route.number,
            type: route.type,
            color: route.color,
            routeName: route.name,
            stopName: stop.name,
            minutes: Math.max(0.5, minutes),
            distance,
            direction: directionLabel,
            vehicleId: vehicle.id,
          });
        }
      }
    }

    results.sort((a, b) => a.minutes - b.minutes);
    return results;
  }

  getAllStops(): string[] {
    const routes = this.routesService.getAll();
    const stops = new Set<string>();
    for (const route of routes) {
      for (const stop of route.stops) {
        stops.add(stop.name);
      }
    }
    return Array.from(stops).sort();
  }
}
