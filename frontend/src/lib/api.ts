const API_BASE = 'http://localhost:5000';

export async function fetchRoutes(type?: string) {
  const url = type ? `${API_BASE}/api/routes?type=${type}` : `${API_BASE}/api/routes`;
  const res = await fetch(url);
  return res.json();
}

export async function fetchETA(stop: string) {
  const res = await fetch(`${API_BASE}/api/eta?stop=${encodeURIComponent(stop)}`);
  return res.json();
}

export async function fetchStops() {
  const res = await fetch(`${API_BASE}/api/eta/stops`);
  return res.json();
}

export async function fetchAllStops(query?: string) {
  const url = query
    ? `${API_BASE}/api/stops?q=${encodeURIComponent(query)}`
    : `${API_BASE}/api/stops`;
  const res = await fetch(url);
  return res.json();
}

export const SOCKET_URL = API_BASE;
