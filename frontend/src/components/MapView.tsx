'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { RouteDef, VehicleState } from '../types';

interface MapViewProps {
  routes: RouteDef[];
  vehicles: VehicleState[];
  selectedRoute: string | null;
}

const TYPE_ICONS: Record<string, string> = {
  bus: '🚌',
  tram: '🚃',
  trolleybus: '🚎',
  marshrutka: '🚐',
};

function createVehicleIcon(vehicle: VehicleState, isSelected: boolean): L.DivIcon {
  const size = isSelected ? 32 : 24;
  const opacity = isSelected ? 1 : 0.85;
  return L.divIcon({
    className: '',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `
      <div style="
        width: ${size}px;
        height: ${size}px;
        border-radius: 50%;
        background: ${vehicle.color};
        border: 3px solid ${vehicle.atStop ? '#ffc107' : '#fff'};
        box-shadow: 0 2px 8px rgba(0,0,0,0.4);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: ${isSelected ? 16 : 12}px;
        transform: rotate(0deg);
        transition: all 0.3s;
        opacity: ${opacity};
        ${vehicle.atStop ? 'animation: pulse 1.5s infinite;' : ''}
      ">${TYPE_ICONS[vehicle.type] || '●'}</div>
    `,
  });
}

function createStopIcon(): L.DivIcon {
  return L.divIcon({
    className: '',
    iconSize: [10, 10],
    iconAnchor: [5, 5],
    html: `
      <div style="
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #fff;
        border: 2px solid #333;
        box-shadow: 0 1px 3px rgba(0,0,0,0.3);
      "></div>
    `,
  });
}

export default function MapView({ routes, vehicles, selectedRoute }: MapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const routeLayersRef = useRef<Map<string, L.LayerGroup>>(new Map());
  const stopLayersRef = useRef<Map<string, L.LayerGroup>>(new Map());
  const vehicleMarkersRef = useRef<Map<string, L.Marker>>(new Map());

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const map = L.map(mapRef.current, {
      center: [46.4825, 30.7233],
      zoom: 13,
      zoomControl: true,
      scrollWheelZoom: true,
      keyboard: true,
      dragging: true,
      zoomSnap: 0,
      zoomDelta: 0.5,
    }).setView([46.4825, 30.7233], 13);

    map.zoomControl.setPosition('bottomright');

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OSM &copy; CARTO',
      maxZoom: 19,
    }).addTo(map);

    mapInstanceRef.current = map;

    const cityStopsLayer = L.layerGroup();
    fetch('http://localhost:5000/api/stops')
      .then((r) => r.json())
      .then((stops: { name: string; lat: number; lng: number }[]) => {
        for (const stop of stops) {
          const marker = L.circleMarker([stop.lat, stop.lng], {
            radius: 3,
            fillColor: '#fff',
            fillOpacity: 0.7,
            stroke: true,
            color: '#667eea',
            weight: 1,
            opacity: 0.5,
          });
          marker.bindTooltip(stop.name, {
            permanent: false,
            direction: 'top',
            offset: [0, -5],
            className: 'stop-marker-label',
          });
          cityStopsLayer.addLayer(marker);
        }
      });

    map.on('zoomend', () => {
      const zoom = map.getZoom();
      if (zoom >= 15 && !map.hasLayer(cityStopsLayer)) {
        cityStopsLayer.addTo(map);
      } else if (zoom < 15 && map.hasLayer(cityStopsLayer)) {
        map.removeLayer(cityStopsLayer);
      }
    });
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    routeLayersRef.current.forEach((layer, id) => {
      if (!routes.find((r) => r.id === id)) {
        map.removeLayer(layer);
        routeLayersRef.current.delete(id);
      }
    });

    stopLayersRef.current.forEach((layer, id) => {
      if (!routes.find((r) => r.id === id)) {
        map.removeLayer(layer);
        stopLayersRef.current.delete(id);
      }
    });

    for (const route of routes) {
      let routeLayer = routeLayersRef.current.get(route.id);
      if (!routeLayer) {
        routeLayer = L.layerGroup().addTo(map);
        routeLayersRef.current.set(route.id, routeLayer);
      }
      routeLayer.clearLayers();

      const isActive = !selectedRoute || selectedRoute === route.id;
      const weight = selectedRoute === route.id ? 5 : 3;
      const opacity = isActive ? 0.9 : 0.15;

      const polyline = L.polyline(route.path, {
        color: route.color,
        weight,
        opacity,
        lineCap: 'round',
        lineJoin: 'round',
      });
      routeLayer.addLayer(polyline);

      if (isActive) {
        const glowLine = L.polyline(route.path, {
          color: route.color,
          weight: weight + 4,
          opacity: opacity * 0.3,
          lineCap: 'round',
          lineJoin: 'round',
        });
        routeLayer.addLayer(glowLine);
      }
    }

    for (const route of routes) {
      let stopLayer = stopLayersRef.current.get(route.id);
      if (!stopLayer) {
        stopLayer = L.layerGroup().addTo(map);
        stopLayersRef.current.set(route.id, stopLayer);
      }
      stopLayer.clearLayers();

      if (!selectedRoute || selectedRoute === route.id) {
        for (const stop of route.stops) {
          const marker = L.marker([stop.lat, stop.lng], {
            icon: createStopIcon(),
          });

          marker.bindTooltip(stop.name, {
            permanent: false,
            direction: 'top',
            offset: [0, -8],
            className: 'stop-marker-label',
          });

          stopLayer.addLayer(marker);
        }
      }
    }
  }, [routes, selectedRoute]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const visibleVehicleIds = new Set<string>();

    for (const vehicle of vehicles) {
      const routeExists = routes.some((r) => r.id === vehicle.routeId);
      if (!routeExists) continue;

      const isVisible = !selectedRoute || selectedRoute === vehicle.routeId;
      if (!isVisible) continue;

      visibleVehicleIds.add(vehicle.id);

      let marker = vehicleMarkersRef.current.get(vehicle.id);
      if (marker) {
        marker.setLatLng([vehicle.lat, vehicle.lng]);
        marker.setIcon(createVehicleIcon(vehicle, selectedRoute === vehicle.routeId));
      } else {
        marker = L.marker([vehicle.lat, vehicle.lng], {
          icon: createVehicleIcon(vehicle, selectedRoute === vehicle.routeId),
        }).addTo(map);

        marker.bindPopup(() => {
          const route = routes.find((r) => r.id === vehicle.routeId);
          return `
            <div class="vehicle-popup">
              <h3>${TYPE_ICONS[vehicle.type]} Маршрут ${vehicle.routeNumber}</h3>
              <p><strong>${route?.name || ''}</strong></p>
              <p>Тип: ${vehicle.type === 'bus' ? 'Автобус' : vehicle.type === 'tram' ? 'Трамвай' : vehicle.type === 'trolleybus' ? 'Троллейбус' : 'Маршрутка'}</p>
              <p>Следующая остановка: <span class="next-stop">${vehicle.nextStop}</span></p>
              <p>${vehicle.atStop ? '🟢 На остановке' : '🔵 В пути'}</p>
            </div>
          `;
        });

        vehicleMarkersRef.current.set(vehicle.id, marker);
      }
    }

    vehicleMarkersRef.current.forEach((marker, id) => {
      if (!visibleVehicleIds.has(id)) {
        map.removeLayer(marker);
        vehicleMarkersRef.current.delete(id);
      }
    });
  }, [vehicles, routes, selectedRoute]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !selectedRoute) return;

    const route = routes.find((r) => r.id === selectedRoute);
    if (route && route.path.length > 0) {
      const bounds = L.latLngBounds(route.path.map((p) => L.latLng(p[0], p[1])));
      map.fitBounds(bounds, { padding: [60, 60], duration: 0.8 });
    }
  }, [selectedRoute, routes]);

  return <div ref={mapRef} style={{ width: '100%', height: '100%' }} />;
}
