// API types matching backend Pydantic schemas exactly

export interface HealthResponse {
  status: string;
  wildfire_model_loaded: boolean;
  landslide_model_loaded: boolean;
  wildfire_model_type: string;
  landslide_model_type: string;
}

export interface WildfireInput {
  latitude: number;
  longitude: number;
  rainfall: number;
  elevation: number;
  slope: number;
  aspect: number;
  temperature: number;
  humidity: number;
  wind_speed: number;
  wind_direction: number;
}

export interface WildfirePrediction {
  fire_probability: number;
  risk_level: RiskLevel;
}

export interface LandslideInput {
  latitude: number;
  longitude: number;
  rainfall: number;
  elevation: number;
  slope: number;
  aspect: number;
}

export interface LandslidePrediction {
  landslide_probability: number;
  risk_level: RiskLevel;
}

export interface RouteRequest {
  start_latitude: number;
  start_longitude: number;
  end_latitude: number;
  end_longitude: number;
  avoid_high_risk: boolean;
  max_risk_threshold: number;
  include_alternative_routes: boolean;
  gamma: number;
}

export interface NavigationStep {
  step_number: number;
  instruction: string;
  road_name?: string | null;
  distance_km: number;
  duration_minutes?: number | null;
  maneuver_type?: string | null;
  maneuver_modifier?: string | null;
  location?: [number, number];
}

export interface RouteSegment {
  segment_id: string;
  u: string;
  v: string;
  name: string | null;
  highway: string;
  distance_km: number;
  estimated_time_minutes: number | null;
  maxspeed_kmh: number | null;
  wildfire_risk: number | null;
  landslide_risk: number | null;
  combined_risk: number | null;
  risk_level: RiskLevel;
  geometry: [number, number][];
}

export interface EvacuationRoute {
  route_id: string;
  route_name?: string | null;
  routing_provider?: string;
  total_distance_km: number;
  estimated_time_minutes: number | null;
  overall_hazard_risk: number;
  overall_risk_level: RiskLevel;
  has_hazard_warnings: boolean;
  path_coordinates: [number, number][];
  segments: RouteSegment[];
  steps?: NavigationStep[];
}

export interface EvacuationRouteResponse {
  status: string;
  message: string | null;
  routing_provider?: string;
  route_verification_status?: string;
  primary_route: EvacuationRoute | null;
  alternative_routes: EvacuationRoute[];
}

export interface HomestayRequest {
  user_latitude: number;
  user_longitude: number;
  destination_latitude?: number | null;
  destination_longitude?: number | null;
  max_distance_km: number;
  emergency_shelters_only: boolean;
  top_n: number;
  w_location_safety: number;
  w_route_safety: number;
  w_proximity: number;
}

export interface HomestayRecommendation {
  osm_id: string;
  name: string | null;
  facility_type: string;
  is_emergency_shelter: boolean;
  latitude: number;
  longitude: number;
  distance_from_user_km: number;
  contact_phone: string | null;
  osm_tags: Record<string, string>;
  wildfire_risk: number | null;
  landslide_risk: number | null;
  combined_risk: number | null;
  risk_level: RiskLevel;
  route_distance_km: number | null;
  route_hazard_risk: number | null;
  route_status: string;
  recommendation_score: number;
  explanation: string;
  price_per_night_inr: null;
  rating: null;
  capacity_beds: number | null;
  realtime_availability: null;
}

export interface HomestayResponse {
  status: string;
  total_found: number;
  recommendations: HomestayRecommendation[];
}

export type RiskLevel = 'Low' | 'Moderate' | 'High' | 'Very High' | string;

// Application-level types
export interface PredictionHistoryEntry {
  id: string;
  type: 'wildfire' | 'landslide';
  timestamp: string;
  input: WildfireInput | LandslideInput;
  result: WildfirePrediction | LandslidePrediction;
  latitude: number;
  longitude: number;
}

export interface MapLocation {
  lat: number;
  lng: number;
}

