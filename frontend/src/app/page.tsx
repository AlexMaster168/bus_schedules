'use client';

import { useState, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { fetchRoutes } from '../lib/api';
import { RouteDef, VehicleState } from '../types';
import { io, Socket } from 'socket.io-client';
import { SOCKET_URL } from '../lib/api';

const MapView = dynamic(() => import('../components/MapView'), { ssr: false });
const ETAWidget = dynamic(() => import('../components/ETAWidget'), { ssr: false });

type TransportFilter = 'all' | 'bus' | 'tram' | 'trolleybus' | 'marshrutka';

const FILTER_LABELS: Record<TransportFilter, string> = {
  all: 'Все',
  bus: 'Автобус',
  tram: 'Трамвай',
  trolleybus: 'Троллейбус',
  marshrutka: 'Маршрутка',
};

const TYPE_LABELS: Record<string, string> = {
  bus: 'Автобус',
  tram: 'Трамвай',
  trolleybus: 'Троллейбус',
  marshrutka: 'Маршрутка',
};

export default function Home() {
  const [routes, setRoutes] = useState<RouteDef[]>([]);
  const [vehicles, setVehicles] = useState<VehicleState[]>([]);
  const [selectedRoute, setSelectedRoute] = useState<string | null>(null);
  const [filter, setFilter] = useState<TransportFilter>('all');
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    fetchRoutes().then(setRoutes);

    const s = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
    });

    s.on('vehicles:update', (data: VehicleState[]) => {
      setVehicles(data);
    });

    setSocket(s);
    return () => { s.disconnect(); };
  }, []);

  const filteredRoutes = routes.filter((r) => filter === 'all' || r.type === filter);

  const getVehicleCount = useCallback(
    (routeId: string) => vehicles.filter((v) => v.routeId === routeId).length,
    [vehicles],
  );

  const totalVehicles = vehicles.length;
  const totalRoutes = filteredRoutes.length;
  const activeStops = filteredRoutes.reduce((sum, r) => sum + r.stops.length, 0);

  return (
    <div className="layout">
      <div className="sidebar">
        <div className="sidebar-header">
          <h1>Одесса Транспорт</h1>
          <p>Карта в реальном времени</p>
        </div>

        <div className="transport-filters">
          {(Object.keys(FILTER_LABELS) as TransportFilter[]).map((f) => (
            <button
              key={f}
              className={`filter-btn ${filter === f ? 'active' : ''}`}
              onClick={() => { setFilter(f); setSelectedRoute(null); }}
            >
              {FILTER_LABELS[f]}
            </button>
          ))}
        </div>

        <ETAWidget />

        <div className="route-list">
          {filteredRoutes.map((route) => (
            <div
              key={route.id}
              className={`route-card ${selectedRoute === route.id ? 'selected' : ''}`}
              onClick={() => setSelectedRoute(selectedRoute === route.id ? null : route.id)}
            >
              <div className="route-card-header">
                <span className="route-badge" style={{ background: route.color }}>
                  {route.number}
                </span>
                <span className="route-name">{route.name}</span>
              </div>
              <div className="route-type-label">{TYPE_LABELS[route.type]}</div>
              <div className="vehicles-count">
                {getVehicleCount(route.id)} транспортных средств на маршруте
              </div>
            </div>
          ))}
        </div>

        <div className="stats-bar">
          <div className="stat-item">
            <span className="stat-value">{totalVehicles}</span>
            <span>Единиц транспорта</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">{totalRoutes}</span>
            <span>Маршрутов</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">{activeStops}</span>
            <span>Остановок</span>
          </div>
        </div>
      </div>

      <div className="map-container">
        <MapView
          routes={filteredRoutes}
          vehicles={vehicles}
          selectedRoute={selectedRoute}
        />
      </div>
    </div>
  );
}
