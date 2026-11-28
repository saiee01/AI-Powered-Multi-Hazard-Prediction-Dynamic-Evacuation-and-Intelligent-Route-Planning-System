import type { RiskLevel } from '../types';

export function getRiskColor(level: RiskLevel): string {
  switch (level) {
    case 'Low': return '#10b981';        // emerald-500
    case 'Moderate': return '#f59e0b';   // amber-500
    case 'High': return '#f97316';       // orange-500
    case 'Very High': return '#ef4444';  // red-500
    default: return '#6b7280';
  }
}

export function getRiskBgClass(level: RiskLevel): string {
  switch (level) {
    case 'Low': return 'risk-low';
    case 'Moderate': return 'risk-moderate';
    case 'High': return 'risk-high';
    case 'Very High': return 'risk-very-high';
    default: return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
  }
}

export function getRiskTextClass(level: RiskLevel): string {
  switch (level) {
    case 'Low': return 'text-emerald-400';
    case 'Moderate': return 'text-yellow-400';
    case 'High': return 'text-orange-400';
    case 'Very High': return 'text-red-400';
    default: return 'text-slate-400';
  }
}

export function probabilityToPercent(p: number): string {
  return (p * 100).toFixed(1) + '%';
}

export function formatDateTime(isoString: string): string {
  return new Date(isoString).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

// Uttarakhand approximate bounds
export const UTTARAKHAND_BOUNDS = {
  north: 31.45,
  south: 28.72,
  east: 81.05,
  west: 77.57,
  centerLat: 30.0668,
  centerLng: 79.0193,
};

export function isInUttarakhand(lat: number, lng: number): boolean {
  return (
    lat >= UTTARAKHAND_BOUNDS.south &&
    lat <= UTTARAKHAND_BOUNDS.north &&
    lng >= UTTARAKHAND_BOUNDS.west &&
    lng <= UTTARAKHAND_BOUNDS.east
  );
}

export const UTTARAKHAND_DISTRICTS = [
  { name: 'Dehradun', lat: 30.3165, lng: 78.0322 },
  { name: 'Haridwar', lat: 29.9457, lng: 78.1642 },
  { name: 'Nainital', lat: 29.3919, lng: 79.4542 },
  { name: 'Almora', lat: 29.5979, lng: 79.6499 },
  { name: 'Pithoragarh', lat: 29.5833, lng: 80.2167 },
  { name: 'Chamoli', lat: 30.3983, lng: 79.3195 },
  { name: 'Rudraprayag', lat: 30.2831, lng: 78.9811 },
  { name: 'Tehri Garhwal', lat: 30.3686, lng: 78.4322 },
  { name: 'Uttarkashi', lat: 30.7268, lng: 78.4354 },
  { name: 'Pauri Garhwal', lat: 30.1495, lng: 78.7797 },
  { name: 'Bageshwar', lat: 29.8360, lng: 79.7703 },
  { name: 'Champawat', lat: 29.3338, lng: 80.0917 },
  { name: 'Udham Singh Nagar', lat: 29.0014, lng: 79.5225 },
];

