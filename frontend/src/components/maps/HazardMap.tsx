import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Mountain, Flame, Layers, Info, MapPin, X } from 'lucide-react';
import { api } from '../../services/api';
import { usePredictionHistory } from '../../hooks/usePredictionHistory';
import { getRiskColor, UTTARAKHAND_BOUNDS, generateId } from '../../utils';
import { RiskBadge } from '../common/RiskIndicator';
import { LoadingSpinner } from '../common/Feedback';
import PageHeader from '../common/PageHeader';
import type { LandslideInput, WildfireInput } from '../../types';

interface PanelPrediction {
  type: 'landslide' | 'wildfire';
  lat: number;
  lng: number;
  probability: number;
  risk_level: string;
  loading: boolean;
  error?: string;
}

export default function HazardMap() {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const boundaryLayerRef = useRef<L.GeoJSON | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const [activeLayers, setActiveLayers] = useState({ landslide: true, wildfire: true, boundary: true });
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [panel, setPanel] = useState<PanelPrediction | null>(null);
  const { history, add } = usePredictionHistory();

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [UTTARAKHAND_BOUNDS.centerLat, UTTARAKHAND_BOUNDS.centerLng],
      zoom: 8,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);

    fetch('/uttarakhand_boundary.geojson')
      .then(r => r.json())
      .then(gj => {
        boundaryLayerRef.current = L.geoJSON(gj, {
          style: { color: '#3b82f6', weight: 2, opacity: 0.8, fillOpacity: 0.04, fillColor: '#3b82f6' },
        }).addTo(map);
        map.fitBounds(boundaryLayerRef.current.getBounds(), { padding: [20, 20] });
      })
      .catch(() => {});

    map.on('click', (e) => {
      setSelectedLocation({ lat: e.latlng.lat, lng: e.latlng.lng });
      setPanel(null);
    });

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      boundaryLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    history.forEach(entry => {
      const prob = 'fire_probability' in entry.result ? entry.result.fire_probability : entry.result.landslide_probability;
      const color = getRiskColor(entry.result.risk_level);
      const isWildfire = entry.type === 'wildfire';

      const icon = L.divIcon({
        html: `<div title="${entry.type}" style="width:14px;height:14px;background:${color};border:2px solid white;border-radius:${isWildfire ? '3px' : '50%'};box-shadow:0 2px 6px rgba(0,0,0,0.5);opacity:0.9"></div>`,
        className: '',
        iconSize: [14, 14],
        iconAnchor: [7, 7],
      });

      const marker = L.marker([entry.latitude, entry.longitude], { icon });
      marker.bindPopup(`
        <div style="min-width:160px;font-size:13px">
          <div style="font-weight:600;margin-bottom:4px;color:${color}">${entry.type === 'wildfire' ? '🔥 Wildfire' : '🏔️ Landslide'} Risk</div>
          <div>Probability: <strong>${(prob * 100).toFixed(1)}%</strong></div>
          <div>Risk Level: <strong style="color:${color}">${entry.result.risk_level}</strong></div>
          <div style="color:#94a3b8;font-size:11px;margin-top:4px">${entry.latitude.toFixed(4)}, ${entry.longitude.toFixed(4)}</div>
          <div style="color:#64748b;font-size:10px">${new Date(entry.timestamp).toLocaleString('en-IN')}</div>
        </div>
      `, { maxWidth: 220 });

      if ((isWildfire && activeLayers.wildfire) || (!isWildfire && activeLayers.landslide)) {
        marker.addTo(layer);
      }
    });
  }, [history, activeLayers]);

  useEffect(() => {
    if (!mapRef.current || !boundaryLayerRef.current) return;
    if (activeLayers.boundary) {
      boundaryLayerRef.current.addTo(mapRef.current);
    } else {
      boundaryLayerRef.current.removeFrom(mapRef.current);
    }
  }, [activeLayers.boundary]);

  const runPrediction = async (type: 'landslide' | 'wildfire') => {
    if (!selectedLocation) return;
    setPanel({ type, lat: selectedLocation.lat, lng: selectedLocation.lng, probability: 0, risk_level: '', loading: true });

    try {
      if (type === 'landslide') {
        const input: LandslideInput = {
          latitude: selectedLocation.lat, longitude: selectedLocation.lng,
          rainfall: 35, elevation: 1500, slope: 30, aspect: 180,
        };
        const res = await api.predictLandslide(input);
        setPanel({ type, lat: selectedLocation.lat, lng: selectedLocation.lng, probability: res.landslide_probability, risk_level: res.risk_level, loading: false });
        add({ id: generateId(), type, timestamp: new Date().toISOString(), input, result: res, latitude: selectedLocation.lat, longitude: selectedLocation.lng });
      } else {
        const input: WildfireInput = {
          latitude: selectedLocation.lat, longitude: selectedLocation.lng,
          rainfall: 2.4, elevation: 1450, slope: 25, aspect: 180,
          temperature: 28, humidity: 42, wind_speed: 4.8, wind_direction: 210,
        };
        const res = await api.predictWildfire(input);
        setPanel({ type, lat: selectedLocation.lat, lng: selectedLocation.lng, probability: res.fire_probability, risk_level: res.risk_level, loading: false });
        add({ id: generateId(), type, timestamp: new Date().toISOString(), input, result: res, latitude: selectedLocation.lat, longitude: selectedLocation.lng });
      }
    } catch (err) {
      setPanel(p => p ? { ...p, loading: false, error: err instanceof Error ? err.message : 'Prediction failed' } : null);
    }
  };

  return (
    <div className="space-y-4 h-full">
      <PageHeader
        title="Interactive Hazard Map"
        subtitle="Uttarakhand, India — Click the map to select a location and run predictions"
        icon={<MapPin size={22} className="text-green-400" />}
      />

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4" style={{ height: 'calc(100vh - 220px)', minHeight: 500 }}>
        <div className="xl:col-span-3 card overflow-hidden relative" style={{ minHeight: 450 }}>
          <div ref={containerRef} className="w-full h-full" style={{ minHeight: 450 }} />

          <div className="absolute top-3 right-3 z-[1000] bg-slate-900/95 border border-slate-700/50 rounded-xl p-3 backdrop-blur-sm shadow-xl">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2">Layers</p>
            {[
              { key: 'boundary', label: 'UK Boundary', color: '#3b82f6' },
              { key: 'landslide', label: 'Landslide', color: '#3b82f6' },
              { key: 'wildfire', label: 'Wildfire', color: '#f97316' },
            ].map(({ key, label, color }) => (
              <label key={key} className="flex items-center gap-2 cursor-pointer py-1">
                <input
                  type="checkbox"
                  checked={activeLayers[key as keyof typeof activeLayers]}
                  onChange={() => setActiveLayers(p => ({ ...p, [key]: !p[key as keyof typeof p] }))}
                  className="rounded"
                />
                <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: color }} />
                <span className="text-xs text-slate-300">{label}</span>
              </label>
            ))}
          </div>

          <div className="absolute bottom-3 left-3 z-[1000] bg-slate-900/95 border border-slate-700/50 rounded-xl p-3 backdrop-blur-sm">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2">Risk Legend</p>
            {[['Low', '#10b981'], ['Moderate', '#f59e0b'], ['High', '#f97316'], ['Very High', '#ef4444']].map(([label, color]) => (
              <div key={label} className="flex items-center gap-2 py-0.5">
                <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: color }} />
                <span className="text-xs text-slate-300">{label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {selectedLocation ? (
            <div className="card p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                  <MapPin size={14} className="text-green-400" /> Selected Location
                </h3>
                <button onClick={() => { setSelectedLocation(null); setPanel(null); }} className="text-slate-500 hover:text-slate-300">
                  <X size={14} />
                </button>
              </div>
              <div className="text-xs text-slate-400 space-y-1 mb-4">
                <p>Lat: <span className="text-slate-200 font-mono">{selectedLocation.lat.toFixed(5)}°N</span></p>
                <p>Lng: <span className="text-slate-200 font-mono">{selectedLocation.lng.toFixed(5)}°E</span></p>
              </div>
              <div className="space-y-2">
                <p className="text-xs text-slate-500 uppercase tracking-wider">Run Prediction</p>
                <button onClick={() => runPrediction('landslide')} disabled={panel?.loading} className="btn-primary w-full text-sm flex items-center justify-center gap-2">
                  <Mountain size={14} /> Landslide Risk
                </button>
                <button onClick={() => runPrediction('wildfire')} disabled={panel?.loading}
                  className="w-full text-sm flex items-center justify-center gap-2 font-medium px-4 py-2 rounded-lg transition-all duration-200 disabled:opacity-50"
                  style={{ background: '#ea580c', color: 'white' }}>
                  <Flame size={14} /> Wildfire Risk
                </button>
              </div>
              <p className="text-[10px] text-slate-600 mt-3 leading-relaxed">Default terrain values used. For precise results, use the dedicated prediction pages.</p>
            </div>
          ) : (
            <div className="card p-4 text-center">
              <MapPin size={28} className="mx-auto mb-2 text-slate-600" />
              <p className="text-sm text-slate-400">Click anywhere on the map to select a location</p>
            </div>
          )}

          {panel && (
            <div className="card p-4">
              <div className="flex items-center gap-2 mb-3">
                {panel.type === 'wildfire' ? <Flame size={15} className="text-orange-400" /> : <Mountain size={15} className="text-blue-400" />}
                <h3 className="text-sm font-semibold text-slate-300 capitalize">{panel.type} Result</h3>
              </div>
              {panel.loading ? (
                <div className="flex justify-center py-4"><LoadingSpinner label="Predicting..." /></div>
              ) : panel.error ? (
                <p className="text-xs text-red-400">{panel.error}</p>
              ) : (
                <div className="space-y-3">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-slate-100">{(panel.probability * 100).toFixed(1)}%</div>
                    <div className="text-xs text-slate-400 mt-1">Probability</div>
                  </div>
                  <div className="flex justify-center">
                    <RiskBadge level={panel.risk_level} size="md" />
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="card p-4">
            <div className="flex items-center gap-2 mb-2">
              <Layers size={14} className="text-slate-400" />
              <p className="text-xs font-semibold text-slate-300">Map Legend</p>
            </div>
            <div className="text-xs text-slate-500 space-y-1">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-500 border border-white/30" />
                <span>Landslide prediction</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-sm bg-orange-500 border border-white/30" />
                <span>Wildfire prediction</span>
              </div>
              <p className="mt-2 text-[10px] text-slate-600">Markers show actual user predictions from this session</p>
            </div>
          </div>

          <div className="card p-3 border border-blue-500/20 bg-blue-500/5">
            <div className="flex items-start gap-2">
              <Info size={13} className="text-blue-400 flex-shrink-0 mt-0.5" />
              <p className="text-[10px] text-blue-300 leading-relaxed">
                Only user-generated prediction markers are shown. The models are trained for Uttarakhand region only.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

