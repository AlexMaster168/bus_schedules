import { Injectable, OnModuleInit } from '@nestjs/common';
import { RoutesService } from '../routes/routes.service';
import { RouteDefinition } from '../data/odessa-routes';

export interface VehicleState {
  id: string;
  routeId: string;
  routeNumber: string;
  type: string;
  color: string;
  lat: number;
  lng: number;
  heading: number;
  progress: number;
  speed: number;
  direction: 1 | -1;
  atStop: boolean;
  nextStop: string;
}

@Injectable()
export class VehiclesService implements OnModuleInit {
  private vehicles: VehicleState[] = [];
  private interval: NodeJS.Timeout;

  constructor(private readonly routesService: RoutesService) {}

  onModuleInit() {
    this.initVehicles();
    this.startSimulation();
  }

  private initVehicles() {
    const routes = this.routesService.getAll();
    let vehicleIndex = 0;

    for (const route of routes) {
      const vehiclesPerRoute = route.type === 'bus' ? 4 : route.type === 'tram' ? 3 : route.type === 'trolleybus' ? 3 : 2;

      for (let i = 0; i < vehiclesPerRoute; i++) {
        const startProgress = Math.random();
        const pos = this.getPositionOnPath(route.path, startProgress);
        this.vehicles.push({
          id: `${route.id}-v${vehicleIndex}`,
          routeId: route.id,
          routeNumber: route.number,
          type: route.type,
          color: route.color,
          lat: pos.lat,
          lng: pos.lng,
          heading: pos.heading,
          progress: startProgress,
          speed: 0.0003 + Math.random() * 0.0002,
          direction: Math.random() > 0.5 ? 1 : -1,
          atStop: false,
          nextStop: route.stops[0].name,
        });
        vehicleIndex++;
      }
    }
  }

  private startSimulation() {
    this.interval = setInterval(() => {
      for (const v of this.vehicles) {
        const route = this.routesService.getById(v.routeId);
        if (!route) continue;

        v.progress += v.speed * v.direction;

        if (v.progress >= 1) {
          v.progress = 1;
          v.direction = -1;
        } else if (v.progress <= 0) {
          v.progress = 0;
          v.direction = 1;
        }

        const pos = this.getPositionOnPath(route.path, v.progress);
        v.lat = pos.lat;
        v.lng = pos.lng;
        v.heading = pos.heading;

        v.atStop = false;
        for (const stop of route.stops) {
          const stopIdx = route.stops.indexOf(stop);
          const stopProgress = stopIdx / (route.stops.length - 1);
          if (Math.abs(v.progress - stopProgress) < 0.02) {
            v.atStop = true;
            const nextIdx = v.direction === 1
              ? Math.min(stopIdx + 1, route.stops.length - 1)
              : Math.max(stopIdx - 1, 0);
            v.nextStop = route.stops[nextIdx].name;
            break;
          }
        }
        if (!v.atStop) {
          const approxStopIdx = Math.round(v.progress * (route.stops.length - 1));
          const dir = v.direction === 1 ? 1 : -1;
          const nextIdx = Math.max(0, Math.min(route.stops.length - 1, approxStopIdx + dir));
          v.nextStop = route.stops[nextIdx].name;
        }
      }
    }, 500);
  }

  private getPositionOnPath(
    path: [number, number][],
    progress: number,
  ): { lat: number; lng: number; heading: number } {
    const totalSegments = path.length - 1;
    const exactSeg = progress * totalSegments;
    const segIdx = Math.min(Math.floor(exactSeg), totalSegments - 1);
    const segProgress = exactSeg - segIdx;

    const p1 = path[segIdx];
    const p2 = path[Math.min(segIdx + 1, path.length - 1)];

    const lat = p1[0] + (p2[0] - p1[0]) * segProgress;
    const lng = p1[1] + (p2[1] - p1[1]) * segProgress;

    const heading = Math.atan2(p2[1] - p1[1], p2[0] - p1[0]) * (180 / Math.PI);

    return { lat, lng, heading };
  }

  getAll(): VehicleState[] {
    return this.vehicles;
  }

  getByRoute(routeId: string): VehicleState[] {
    return this.vehicles.filter((v) => v.routeId === routeId);
  }

  getByType(type: string): VehicleState[] {
    return this.vehicles.filter((v) => v.type === type);
  }
}
