import { ALL_ROUTES } from './routes';

export type TransportType = 'bus' | 'tram' | 'trolleybus' | 'marshrutka';

export interface Stop {
  name: string;
  lat: number;
  lng: number;
}

export interface RouteDefinition {
  id: string;
  number: string;
  type: TransportType;
  name: string;
  color: string;
  stops: Stop[];
  path: [number, number][];
}

export const ODESSA_ROUTES: RouteDefinition[] = ALL_ROUTES;
