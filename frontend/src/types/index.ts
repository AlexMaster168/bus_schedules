export type TransportType = 'bus' | 'tram' | 'trolleybus' | 'marshrutka';

export interface Stop {
  name: string;
  lat: number;
  lng: number;
}

export interface RouteDef {
  id: string;
  number: string;
  type: TransportType;
  name: string;
  color: string;
  stops: Stop[];
  path: [number, number][];
}

export interface VehicleState {
  id: string;
  routeId: string;
  routeNumber: string;
  type: TransportType;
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
