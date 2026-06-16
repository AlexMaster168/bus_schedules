import { Injectable } from '@nestjs/common';
import * as allStops from '../data/odessa-all-stops.json';

export interface CityStop {
  name: string;
  lat: number;
  lng: number;
  type: string;
}

@Injectable()
export class StopsService {
  private stops: CityStop[] = allStops;

  getAll(): CityStop[] {
    return this.stops;
  }

  search(query: string): CityStop[] {
    const q = query.toLowerCase();
    return this.stops
      .filter((s) => s.name.toLowerCase().includes(q))
      .slice(0, 20);
  }
}
