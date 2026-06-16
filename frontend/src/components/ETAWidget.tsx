'use client';

import { useState, useEffect, useRef } from 'react';
import { fetchETA, fetchAllStops } from '../lib/api';

interface ETAItem {
  routeNumber: string;
  type: string;
  color: string;
  routeName: string;
  minutes: number;
  distance: number;
  direction: string;
}

interface CityStop {
  name: string;
  lat: number;
  lng: number;
}

const TYPE_EMOJI: Record<string, string> = {
  bus: '🚌',
  tram: '🚃',
  trolleybus: '🚎',
  marshrutka: '🚐',
};

export default function ETAWidget() {
  const [query, setQuery] = useState('');
  const [filtered, setFiltered] = useState<CityStop[]>([]);
  const [results, setResults] = useState<ETAItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedStop, setSelectedStop] = useState<CityStop | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<number | null>(null);

  const searchStops = async (q: string) => {
    if (q.length < 1) { setFiltered([]); return; }
    const data = await fetchAllStops(q);
    setFiltered(data.slice(0, 8));
  };

  const handleQueryChange = (value: string) => {
    setQuery(value);
    setShowDropdown(true);
    setSelectedStop(null);
    if (!value.trim()) { setResults([]); setFiltered([]); return; }
    clearTimeout(debounceRef.current ?? undefined);
    debounceRef.current = window.setTimeout(() => searchStops(value), 200);
  };

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const search = async (stopName: string) => {
    setQuery(stopName);
    setShowDropdown(false);
    if (!stopName.trim()) {
      setResults([]);
      setSelectedStop(null);
      return;
    }
    setLoading(true);
    setSelectedStop({ name: stopName, lat: 0, lng: 0 });
    try {
      const data = await fetchETA(stopName);
      setResults(data);
    } catch {
      setResults([]);
    }
    setLoading(false);
  };

  const selectStop = (stop: CityStop) => {
    setQuery(stop.name);
    setSelectedStop(stop);
    setShowDropdown(false);
    search(stop.name);
  };

  const formatMinutes = (m: number) => {
    if (m < 1) return '< 1 хв';
    if (m < 5) return `${Math.round(m)} хв`;
    return `${Math.round(m)} хв`;
  };

  return (
    <div className="eta-widget">
      <div className="eta-header">
        <span className="eta-icon">📍</span>
        <span>Коли приїде транспорт?</span>
      </div>

      <div className="eta-search" ref={wrapperRef}>
        <input
          type="text"
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          onFocus={() => setShowDropdown(true)}
          placeholder="Назва зупинки..."
          className="eta-input"
        />
        {showDropdown && filtered.length > 0 && (
          <div className="eta-dropdown">
            {filtered.map((stop) => (
              <div
                key={stop.name + stop.lat}
                className="eta-dropdown-item"
                onClick={() => selectStop(stop)}
              >
                {stop.name}
              </div>
            ))}
          </div>
        )}
      </div>

      {loading && <div className="eta-loading">Завантаження...</div>}

      {!loading && results.length > 0 && (
        <div className="eta-results">
          {results.map((item, i) => (
            <div key={i} className="eta-item">
              <div className="eta-item-left">
                <span className="eta-badge" style={{ background: item.color }}>
                  {TYPE_EMOJI[item.type]} {item.routeNumber}
                </span>
                <span className="eta-route-name">{item.routeName}</span>
              </div>
              <div className="eta-item-right">
                <span className="eta-time">{formatMinutes(item.minutes)}</span>
                <span className="eta-distance">{item.distance}м · {item.direction}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && results.length === 0 && query.length > 0 && (
        <div className="eta-empty">Транспорт не знайдено</div>
      )}
    </div>
  );
}
