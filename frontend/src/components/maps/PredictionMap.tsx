import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { UTTARAKHAND_BOUNDS } from '../../utils';

interface PredictionMapProps {
  lat: number;
  lng: number;
  onLocationSelect: (lat: number, lng: number) => void;
  height?: string;
  markerColor?: 'blue' | 'orange';
}

export default function PredictionMap({
  lat,
  lng,
  onLocationSelect,
  height = '300px',
  markerColor = 'blue',
}: PredictionMapProps) {
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const color = markerColor === 'orange' ? '#f97316' : '#3b82f6';

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [UTTARAKHAND_BOUNDS.centerLat, UTTARAKHAND_BOUNDS.centerLng],
      zoom: 7,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    const icon = L.divIcon({
      html: `<div style="width:16px;height:16px;background:${color};border:3px solid white;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,0.5)"></div>`,
      className: '',
      iconSize: [16, 16],
      iconAnchor: [8, 8],
    });

    markerRef.current = L.marker([lat, lng], { icon, draggable: true }).addTo(map);

    markerRef.current.on('dragend', (e) => {
      const pos = e.target.getLatLng();
      onLocationSelect(pos.lat, pos.lng);
    });

    map.on('click', (e) => {
      const { lat: clickLat, lng: clickLng } = e.latlng;
      markerRef.current?.setLatLng([clickLat, clickLng]);
      onLocationSelect(clickLat, clickLng);
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (markerRef.current) {
      markerRef.current.setLatLng([lat, lng]);
    }
  }, [lat, lng]);

  return <div ref={containerRef} style={{ height, width: '100%' }} className="rounded-lg overflow-hidden" />;
}

