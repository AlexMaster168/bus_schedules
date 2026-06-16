import { TRAM_ROUTES } from './tram.routes';
import { TROLLEYBUS_ROUTES } from './trolleybus.routes';
import { BUS_ROUTES } from './bus.routes';
import { MARSHRUTKA_ROUTES } from './marshrutka.routes';

export const ALL_ROUTES = [
  ...TRAM_ROUTES,
  ...TROLLEYBUS_ROUTES,
  ...BUS_ROUTES,
  ...MARSHRUTKA_ROUTES,
];
