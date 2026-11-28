import axios, { AxiosError } from 'axios';
import type {
  HealthResponse,
  WildfireInput,
  WildfirePrediction,
  LandslideInput,
  LandslidePrediction,
  RouteRequest,
  EvacuationRouteResponse,
  HomestayRequest,
  HomestayResponse,
} from '../types';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// Generic error handler
function handleApiError(error: unknown): never {
  if (error instanceof AxiosError) {
    if (error.code === 'ECONNREFUSED' || error.code === 'ERR_NETWORK') {
      throw new Error('Cannot connect to backend. Ensure the server is running at ' + BASE_URL);
    }
    if (error.code === 'ECONNABORTED') {
      throw new Error('Request timed out. The server may be overloaded.');
    }
    const detail = error.response?.data?.detail;
    if (detail) throw new Error(typeof detail === 'string' ? detail : JSON.stringify(detail));
    throw new Error(`API error ${error.response?.status}: ${error.message}`);
  }
  throw error;
}

export const api = {
  async getHealth(): Promise<HealthResponse> {
    try {
      const { data } = await apiClient.get<HealthResponse>('/health');
      return data;
    } catch (err) {
      return handleApiError(err);
    }
  },

  async predictWildfire(input: WildfireInput): Promise<WildfirePrediction> {
    try {
      const { data } = await apiClient.post<WildfirePrediction>('/predict/wildfire', input);
      return data;
    } catch (err) {
      return handleApiError(err);
    }
  },

  async predictLandslide(input: LandslideInput): Promise<LandslidePrediction> {
    try {
      const { data } = await apiClient.post<LandslidePrediction>('/predict/landslide', input);
      return data;
    } catch (err) {
      return handleApiError(err);
    }
  },

  async planEvacuationRoute(request: RouteRequest): Promise<EvacuationRouteResponse> {
    try {
      const { data } = await apiClient.post<EvacuationRouteResponse>('/route/evacuate', request);
      return data;
    } catch (err) {
      return handleApiError(err);
    }
  },

  async recommendHomestays(request: HomestayRequest): Promise<HomestayResponse> {
    try {
      const { data } = await apiClient.post<HomestayResponse>('/recommend/homestays', request);
      return data;
    } catch (err) {
      return handleApiError(err);
    }
  },
};

export { BASE_URL };

