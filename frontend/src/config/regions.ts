export interface RegionConfig {
  id: string;
  name: string;
  state: string;
  country: string;
  status: 'active' | 'in_development' | 'planned';
  center: [number, number];
  bounds: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
  supportedHazards: ('landslide' | 'wildfire' | 'flood')[];
  modelVersions: {
    landslide?: string;
    wildfire?: string;
  };
  roadNetworkSource: string;
  terrainEngine: string;
  notes: string;
}

export const REGIONS: RegionConfig[] = [
  {
    id: 'uttarakhand',
    name: 'Uttarakhand State',
    state: 'Uttarakhand',
    country: 'India',
    status: 'active',
    center: [30.0668, 79.0193],
    bounds: {
      north: 31.45,
      south: 28.72,
      east: 81.05,
      west: 77.57,
    },
    supportedHazards: ['landslide', 'wildfire'],
    modelVersions: {
      landslide: 'RandomForestClassifier v2.0 (Uttarakhand Scope)',
      wildfire: 'RandomForestClassifier v2.0 (Uttarakhand Scope)',
    },
    roadNetworkSource: 'OpenStreetMap (OSM) Graph Engine',
    terrainEngine: 'cKDTree Spatial Interpolation Engine',
    notes: 'Primary operational region. Models and road network graph loaded in active production.',
  },
  {
    id: 'himachal_pradesh',
    name: 'Himachal Pradesh',
    state: 'Himachal Pradesh',
    country: 'India',
    status: 'in_development',
    center: [31.1048, 77.1734],
    bounds: {
      north: 33.22,
      south: 30.38,
      east: 79.04,
      west: 75.77,
    },
    supportedHazards: ['landslide', 'wildfire', 'flood'],
    modelVersions: {
      landslide: 'RF-HP-v1.0 (Training Pipeline)',
      wildfire: 'RF-HP-v1.0 (Training Pipeline)',
    },
    roadNetworkSource: 'OpenStreetMap HP Grid',
    terrainEngine: 'cKDTree Spatial Engine',
    notes: 'Geographical expansion region: Satellite imagery and slope datasets currently undergoing preprocessing.',
  },
  {
    id: 'sikkim',
    name: 'Sikkim Eastern Himalaya',
    state: 'Sikkim',
    country: 'India',
    status: 'planned',
    center: [27.5330, 88.5122],
    bounds: {
      north: 28.13,
      south: 27.08,
      east: 88.92,
      west: 88.01,
    },
    supportedHazards: ['landslide', 'flood'],
    modelVersions: {},
    roadNetworkSource: 'OpenStreetMap Sikkim Regional Graph',
    terrainEngine: 'cKDTree Spatial Engine',
    notes: 'Planned expansion for Eastern Himalayan landslide monitoring.',
  },
];

