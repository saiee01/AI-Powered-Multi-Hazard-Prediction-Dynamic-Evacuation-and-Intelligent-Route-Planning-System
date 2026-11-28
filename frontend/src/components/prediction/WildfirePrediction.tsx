import { useState } from 'react';
import { Flame, MapPin, RotateCcw, Send, Info, Wind, Thermometer, Droplets } from 'lucide-react';
import { api } from '../../services/api';
import { usePredictionHistory } from '../../hooks/usePredictionHistory';
import PageHeader from '../common/PageHeader';
import { RiskGauge, RiskBar } from '../common/RiskIndicator';
import { ErrorMessage, LoadingSpinner } from '../common/Feedback';
import { generateId, UTTARAKHAND_BOUNDS } from '../../utils';
import type { WildfireInput, WildfirePrediction } from '../../types';
import PredictionMap from '../maps/PredictionMap';

const DEFAULT_INPUT: WildfireInput = {
  latitude: 30.0668,
  longitude: 79.0193,
  rainfall: 2.4,
  elevation: 1450,
  slope: 25.3,
  aspect: 180,
  temperature: 28.5,
  humidity: 42,
  wind_speed: 4.8,
  wind_direction: 210,
};

type FormErrors = Partial<Record<keyof WildfireInput, string>>;

function validate(input: WildfireInput): FormErrors {
  const errors: FormErrors = {};
  if (input.latitude < UTTARAKHAND_BOUNDS.south || input.latitude > UTTARAKHAND_BOUNDS.north)
    errors.latitude = `Latitude must be within Uttarakhand (${UTTARAKHAND_BOUNDS.south}–${UTTARAKHAND_BOUNDS.north}°N)`;
  if (input.longitude < UTTARAKHAND_BOUNDS.west || input.longitude > UTTARAKHAND_BOUNDS.east)
    errors.longitude = `Longitude must be within Uttarakhand (${UTTARAKHAND_BOUNDS.west}–${UTTARAKHAND_BOUNDS.east}°E)`;
  if (input.rainfall < 0) errors.rainfall = 'Rainfall must be ≥ 0 mm';
  if (input.slope < 0 || input.slope > 90) errors.slope = 'Slope must be 0–90°';
  if (input.aspect < 0 || input.aspect > 360) errors.aspect = 'Aspect must be 0–360°';
  if (input.humidity < 0 || input.humidity > 100) errors.humidity = 'Humidity must be 0–100%';
  if (input.wind_speed < 0) errors.wind_speed = 'Wind speed must be ≥ 0 m/s';
  if (input.wind_direction < 0 || input.wind_direction > 360) errors.wind_direction = 'Wind direction must be 0–360°';
  return errors;
}

interface InputFieldProps {
  label: string;
  name: keyof WildfireInput;
  value: number;
  onChange: (name: keyof WildfireInput, value: number) => void;
  error?: string;
  unit?: string;
  min?: number;
  max?: number;
  step?: number;
  hint?: string;
  icon?: React.ReactNode;
}

function InputField({ label, name, value, onChange, error, unit, min, max, step = 0.1, hint, icon }: InputFieldProps) {
  return (
    <div>
      <label className="label flex items-center gap-1.5">
        {icon}
        {label}{unit && <span className="text-slate-500 ml-1 normal-case">({unit})</span>}
      </label>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={e => onChange(name, parseFloat(e.target.value) || 0)}
        className={`input-field ${error ? 'border-red-500/70 focus:ring-red-500/50' : ''}`}
      />
      {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
      {hint && !error && <p className="text-xs text-slate-500 mt-1">{hint}</p>}
    </div>
  );
}

export default function WildfirePrediction() {
  const [input, setInput] = useState<WildfireInput>(DEFAULT_INPUT);
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<WildfirePrediction | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [showMap, setShowMap] = useState(false);
  const { add } = usePredictionHistory();

  const handleChange = (name: keyof WildfireInput, value: number) => {
    setInput(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: undefined }));
    setResult(null);
    setApiError(null);
  };

  const handleMapClick = (lat: number, lng: number) => {
    setInput(prev => ({ ...prev, latitude: parseFloat(lat.toFixed(5)), longitude: parseFloat(lng.toFixed(5)) }));
    setErrors(prev => ({ ...prev, latitude: undefined, longitude: undefined }));
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const validationErrors = validate(input);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setLoading(true);
    setApiError(null);
    setResult(null);
    try {
      const res = await api.predictWildfire(input);
      setResult(res);
      add({
        id: generateId(),
        type: 'wildfire',
        timestamp: new Date().toISOString(),
        input,
        result: res,
        latitude: input.latitude,
        longitude: input.longitude,
      });
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Prediction failed');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setInput(DEFAULT_INPUT);
    setErrors({});
    setResult(null);
    setApiError(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Wildfire Risk Prediction"
        subtitle="AI-powered fire risk probability assessment using Random Forest model trained on Uttarakhand data"
        icon={<Flame size={22} className="text-orange-400" />}
        actions={
          <button onClick={() => setShowMap(!showMap)} className="btn-secondary flex items-center gap-2 text-sm">
            <MapPin size={15} />
            {showMap ? 'Hide Map' : 'Pick from Map'}
          </button>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        <div className={`${result ? 'xl:col-span-3' : 'xl:col-span-5'} space-y-4`}>
          {showMap && (
            <div className="card overflow-hidden">
              <div className="p-3 border-b border-slate-700/50 flex items-center gap-2">
                <MapPin size={14} className="text-orange-400" />
                <span className="text-sm text-slate-300 font-medium">Click on the map to set location</span>
              </div>
              <PredictionMap lat={input.latitude} lng={input.longitude} onLocationSelect={handleMapClick} height="300px" markerColor="orange" />
            </div>
          )}

          <div className="card p-5">
            <div className="flex items-center gap-2 mb-5">
              <Info size={15} className="text-orange-400" />
              <p className="text-xs text-slate-400">All 10 features are required. Provide terrain, weather, and location data for the target area.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-3">📍 Location</p>
                <div className="grid grid-cols-2 gap-4">
                  <InputField label="Latitude" name="latitude" value={input.latitude} onChange={handleChange}
                    error={errors.latitude} unit="°N" min={28.72} max={31.45} step={0.0001} hint={`${UTTARAKHAND_BOUNDS.south}–${UTTARAKHAND_BOUNDS.north}°N`} />
                  <InputField label="Longitude" name="longitude" value={input.longitude} onChange={handleChange}
                    error={errors.longitude} unit="°E" min={77.57} max={81.05} step={0.0001} hint={`${UTTARAKHAND_BOUNDS.west}–${UTTARAKHAND_BOUNDS.east}°E`} />
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-3">🏔️ Terrain</p>
                <div className="grid grid-cols-2 gap-4">
                  <InputField label="Rainfall" name="rainfall" value={input.rainfall} onChange={handleChange}
                    error={errors.rainfall} unit="mm" min={0} step={0.1} />
                  <InputField label="Elevation" name="elevation" value={input.elevation} onChange={handleChange}
                    error={errors.elevation} unit="m" step={1} />
                  <InputField label="Slope" name="slope" value={input.slope} onChange={handleChange}
                    error={errors.slope} unit="°" min={0} max={90} step={0.1} />
                  <InputField label="Aspect" name="aspect" value={input.aspect} onChange={handleChange}
                    error={errors.aspect} unit="°" min={0} max={360} step={1} />
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-3">🌡️ Weather Conditions</p>
                <div className="grid grid-cols-2 gap-4">
                  <InputField label="Temperature" name="temperature" value={input.temperature} onChange={handleChange}
                    error={errors.temperature} unit="°C" step={0.1} icon={<Thermometer size={12} className="text-red-400" />} />
                  <InputField label="Humidity" name="humidity" value={input.humidity} onChange={handleChange}
                    error={errors.humidity} unit="%" min={0} max={100} step={0.1} icon={<Droplets size={12} className="text-blue-400" />} />
                  <InputField label="Wind Speed" name="wind_speed" value={input.wind_speed} onChange={handleChange}
                    error={errors.wind_speed} unit="m/s" min={0} step={0.1} icon={<Wind size={12} className="text-slate-400" />} />
                  <InputField label="Wind Direction" name="wind_direction" value={input.wind_direction} onChange={handleChange}
                    error={errors.wind_direction} unit="°" min={0} max={360} step={1} hint="0°=N, 90°=E, 180°=S, 270°=W" />
                </div>
              </div>

              {apiError && <ErrorMessage message={apiError} onRetry={() => handleSubmit()} />}

              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2 flex-1 justify-center"
                  style={{ background: loading ? undefined : 'linear-gradient(135deg, #ea580c, #c2410c)' }}>
                  {loading ? <LoadingSpinner size="sm" /> : <Send size={16} />}
                  {loading ? 'Predicting...' : 'Run Prediction'}
                </button>
                <button type="button" onClick={handleReset} className="btn-secondary flex items-center gap-2">
                  <RotateCcw size={15} />
                  Reset
                </button>
              </div>
            </form>
          </div>
        </div>

        {result && (
          <div className="xl:col-span-2 space-y-4">
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-slate-300 mb-5 flex items-center gap-2">
                <Flame size={15} className="text-orange-400" />
                Prediction Result
              </h3>
              <div className="flex justify-center mb-5">
                <RiskGauge probability={result.fire_probability} level={result.risk_level} label="Wildfire Risk" />
              </div>
              <RiskBar probability={result.fire_probability} level={result.risk_level} label="Fire Probability" />
            </div>

            <div className="card p-5">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-3">Input Summary</h3>
              <div className="space-y-1.5 text-sm">
                {Object.entries(input).map(([k, v]) => (
                  <div key={k} className="flex justify-between items-center py-1 border-b border-slate-700/30 last:border-0">
                    <span className="text-slate-400 capitalize">{k.replace(/_/g, ' ')}</span>
                    <span className="text-slate-200 font-medium tabular-nums">{typeof v === 'number' ? v.toFixed(3) : v}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card p-4 border border-orange-500/20 bg-orange-500/5">
              <p className="text-xs text-orange-300 leading-relaxed">
                <span className="font-semibold">Model Note:</span> Wildfire predictions are research-grade outputs from a RandomForest model trained on Uttarakhand data. Not a substitute for official fire alerts.
              </p>
            </div>

            <button onClick={() => { setResult(null); setInput(DEFAULT_INPUT); }} className="btn-secondary w-full">
              Make Another Prediction
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

