"""
Data Acquisition Layer for AI-Powered Multi-Hazard Prediction System.

Provides real data loaders for:
- OpenStreetMap road networks
- OpenStreetMap accommodation & shelter POIs
- Open-Meteo real-time weather features
- Spatial terrain KD-Tree lookup (elevation, slope, aspect)
"""

from .accommodations import AccommodationAcquirer
from .cache import get_cached_data, save_cached_data
from .road_network import RoadNetworkAcquirer
from .terrain import TerrainLookupEngine
from .weather import WeatherAcquirer

__all__ = [
    "RoadNetworkAcquirer",
    "AccommodationAcquirer",
    "WeatherAcquirer",
    "TerrainLookupEngine",
    "get_cached_data",
    "save_cached_data",
]
