"""
FastAPI backend for the Multi-Hazard Prediction System.

Endpoints:
    GET  /health
    POST /predict/wildfire
    POST /predict/landslide

Both models are loaded once at startup.
Neither model is retrained or modified at runtime.
"""

import logging
import sys
from contextlib import asynccontextmanager
from pathlib import Path

# Ensure backend directory is in sys.path for internal imports
BACKEND_DIR = Path(__file__).resolve().parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from data_acquisition import (

    AccommodationAcquirer,
    RoadNetworkAcquirer,
    TerrainLookupEngine,
    WeatherAcquirer,
)
from homestay_recommender import HomestayRecommender
from predictor import LandslidePredictor, WildfirePredictor
from route_planner import RoutePlanner
from schemas import (
    EvacuationRouteResponse,
    HealthResponse,
    HomestayRequest,
    HomestayResponse,
    LandslideInput,
    LandslidePrediction,
    RouteRequest,
    WildfireInput,
    WildfirePrediction,
)



# ============================================================
# LOGGING
# ============================================================

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
)

logger = logging.getLogger(__name__)


# ============================================================
# MODEL PATHS
# ============================================================

PROJECT_ROOT = Path(__file__).resolve().parent.parent

WILDFIRE_MODEL_PATH = (
    PROJECT_ROOT
    / "models"
    / "wildfire"
    / "wildfire_random_forest.pkl"
)

LANDSLIDE_MODEL_PATH = (
    PROJECT_ROOT
    / "models"
    / "landslide"
    / "landslide_random_forest.pkl"
)


# ============================================================
# GLOBAL PREDICTORS & ENGINES
# ============================================================

wildfire_predictor: WildfirePredictor | None = None
landslide_predictor: LandslidePredictor | None = None
terrain_lookup: TerrainLookupEngine | None = None
weather_acquirer: WeatherAcquirer | None = None
road_network_acquirer: RoadNetworkAcquirer | None = None
accommodation_acquirer: AccommodationAcquirer | None = None
route_planner: RoutePlanner | None = None
homestay_recommender: HomestayRecommender | None = None


# ============================================================
# LIFESPAN
# ============================================================

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Load pre-trained models and data engines once when the API starts."""

    global wildfire_predictor
    global landslide_predictor
    global terrain_lookup
    global weather_acquirer
    global road_network_acquirer
    global accommodation_acquirer
    global route_planner
    global homestay_recommender

    logger.info("=" * 70)
    logger.info("Multi-Hazard Prediction & Evacuation API starting")
    logger.info("=" * 70)

    # --------------------------------------------------------
    # Wildfire
    # --------------------------------------------------------

    logger.info("Wildfire model path: %s", WILDFIRE_MODEL_PATH)

    try:
        wildfire_predictor = WildfirePredictor(
            model_path=WILDFIRE_MODEL_PATH
        )

        logger.info(
            "Wildfire model loaded successfully: %s",
            wildfire_predictor.model_type,
        )

    except Exception as exc:
        logger.error(
            "Failed to load wildfire model: %s",
            exc,
        )

        wildfire_predictor = None

    # --------------------------------------------------------
    # Landslide
    # --------------------------------------------------------

    logger.info("Landslide model path: %s", LANDSLIDE_MODEL_PATH)

    try:
        landslide_predictor = LandslidePredictor(
            model_path=LANDSLIDE_MODEL_PATH
        )

        logger.info(
            "Landslide model loaded successfully: %s",
            landslide_predictor.model_type,
        )

    except Exception as exc:
        logger.error(
            "Failed to load landslide model: %s",
            exc,
        )

        landslide_predictor = None

    # --------------------------------------------------------
    # Data Acquisition Engines, Route Planner & Homestay Recommender
    # --------------------------------------------------------
    try:
        terrain_lookup = TerrainLookupEngine()
        weather_acquirer = WeatherAcquirer()
        road_network_acquirer = RoadNetworkAcquirer()
        accommodation_acquirer = AccommodationAcquirer()

        if wildfire_predictor and landslide_predictor:
            route_planner = RoutePlanner(
                road_network_acquirer=road_network_acquirer,
                terrain_lookup=terrain_lookup,
                weather_acquirer=weather_acquirer,
                wildfire_predictor=wildfire_predictor,
                landslide_predictor=landslide_predictor,
            )
            route_planner.load_network_graph()

            homestay_recommender = HomestayRecommender(
                accommodation_acquirer=accommodation_acquirer,
                terrain_lookup=terrain_lookup,
                weather_acquirer=weather_acquirer,
                wildfire_predictor=wildfire_predictor,
                landslide_predictor=landslide_predictor,
                route_planner=route_planner,
            )
            homestay_recommender.load_accommodations()
            logger.info("HomestayRecommender engine initialized successfully.")
    except Exception as exc:
        logger.error("Failed to initialize engines: %s", exc, exc_info=True)
        homestay_recommender = None


    logger.info("=" * 70)
    logger.info("Model & Engine loading complete")
    logger.info("=" * 70)

    yield

    logger.info("Multi-Hazard Prediction & Evacuation API shutting down")



# ============================================================
# FASTAPI APPLICATION
# ============================================================

app = FastAPI(
    title="AI-Powered Multi-Hazard Prediction API",
    description=(
        "Inference backend for the AI-Powered Multi-Hazard Prediction, "
        "Dynamic Evacuation and Intelligent Route Planning System. "
        "Loads pre-trained wildfire and landslide Random Forest models."
    ),
    version="2.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
)


# ============================================================
# CORS
# ============================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


# ============================================================
# GET /health
# ============================================================

@app.get(
    "/health",
    response_model=HealthResponse,
    tags=["Health"],
)
def health() -> HealthResponse:
    """Return the loading status of both hazard models."""

    wildfire_loaded = (
        wildfire_predictor is not None
        and wildfire_predictor.is_loaded
    )

    landslide_loaded = (
        landslide_predictor is not None
        and landslide_predictor.is_loaded
    )

    return HealthResponse(
        status=(
            "ok"
            if wildfire_loaded and landslide_loaded
            else "degraded"
        ),
        wildfire_model_loaded=wildfire_loaded,
        landslide_model_loaded=landslide_loaded,
        wildfire_model_type=(
            wildfire_predictor.model_type
            if wildfire_loaded
            else "Unknown"
        ),
        landslide_model_type=(
            landslide_predictor.model_type
            if landslide_loaded
            else "Unknown"
        ),
    )


# ============================================================
# POST /predict/wildfire
# ============================================================

@app.post(
    "/predict/wildfire",
    response_model=WildfirePrediction,
    tags=["Prediction"],
)
def predict_wildfire(
    input_data: WildfireInput,
) -> WildfirePrediction:

    if (
        wildfire_predictor is None
        or not wildfire_predictor.is_loaded
    ):
        raise HTTPException(
            status_code=503,
            detail="Wildfire model is not loaded.",
        )

    try:
        probability, risk_level = wildfire_predictor.predict(
            input_data.model_dump()
        )

        return WildfirePrediction(
            fire_probability=round(probability, 5),
            risk_level=risk_level,
        )

    except Exception as exc:
        logger.error(
            "Wildfire prediction error: %s",
            exc,
            exc_info=True,
        )

        raise HTTPException(
            status_code=500,
            detail=f"Wildfire prediction failed: {exc}",
        )


# ============================================================
# POST /predict/landslide
# ============================================================

@app.post(
    "/predict/landslide",
    response_model=LandslidePrediction,
    tags=["Prediction"],
)
def predict_landslide(
    input_data: LandslideInput,
) -> LandslidePrediction:

    if (
        landslide_predictor is None
        or not landslide_predictor.is_loaded
    ):
        raise HTTPException(
            status_code=503,
            detail="Landslide model is not loaded.",
        )

    try:
        probability, risk_level = landslide_predictor.predict(
            input_data.model_dump()
        )

        return LandslidePrediction(
            landslide_probability=round(probability, 5),
            risk_level=risk_level,
        )

    except Exception as exc:
        logger.error(
            "Landslide prediction error: %s",
            exc,
            exc_info=True,
        )

        raise HTTPException(
            status_code=500,
            detail=f"Landslide prediction failed: {exc}",
        )


# ============================================================
# POST /route/evacuate & POST /route/calculate
# ============================================================

@app.post(
    "/route/evacuate",
    response_model=EvacuationRouteResponse,
    tags=["Evacuation Routing"],
)
@app.post(
    "/route/calculate",
    response_model=EvacuationRouteResponse,
    tags=["Evacuation Routing"],
)
def evacuate_route(
    request: RouteRequest,
) -> EvacuationRouteResponse:
    """Calculate Google Maps-style road navigation & risk-aware evacuation route avoiding hazards."""

    global route_planner

    if route_planner is None or not route_planner.is_initialized:
        # Fallback initialization on demand if lifespan deferred
        if (
            wildfire_predictor is not None
            and wildfire_predictor.is_loaded
            and landslide_predictor is not None
            and landslide_predictor.is_loaded
        ):
            try:
                t_engine = terrain_lookup or TerrainLookupEngine()
                w_engine = weather_acquirer or WeatherAcquirer()
                r_engine = road_network_acquirer or RoadNetworkAcquirer()

                route_planner = RoutePlanner(
                    road_network_acquirer=r_engine,
                    terrain_lookup=t_engine,
                    weather_acquirer=w_engine,
                    wildfire_predictor=wildfire_predictor,
                    landslide_predictor=landslide_predictor,
                )
                route_planner.load_network_graph()
            except Exception as exc:
                logger.error("Dynamic initialization of RoutePlanner failed: %s", exc)

        if route_planner is None or not route_planner.is_initialized:
            raise HTTPException(
                status_code=503,
                detail="Evacuation route planning engine is unavailable or hazard models not loaded.",
            )

    try:
        response = route_planner.plan_evacuation_route(request)
        return response

    except Exception as exc:
        logger.error("Evacuation routing error: %s", exc, exc_info=True)
        raise HTTPException(
            status_code=500,
            detail=f"Evacuation route planning failed: {exc}",
        )


# ============================================================
# POST /recommend/homestays
# ============================================================

@app.post(
    "/recommend/homestays",
    response_model=HomestayResponse,
    tags=["Accommodation Recommendation"],
)
def recommend_homestays(
    request: HomestayRequest,
) -> HomestayResponse:
    """Recommend top-N safe accommodations and shelters based on hazard risk and route safety."""

    global homestay_recommender

    if homestay_recommender is None or not homestay_recommender.is_initialized:
        # Fallback initialization on demand
        if (
            wildfire_predictor is not None
            and wildfire_predictor.is_loaded
            and landslide_predictor is not None
            and landslide_predictor.is_loaded
        ):
            try:
                t_engine = terrain_lookup or TerrainLookupEngine()
                w_engine = weather_acquirer or WeatherAcquirer()
                r_engine = road_network_acquirer or RoadNetworkAcquirer()
                a_engine = accommodation_acquirer or AccommodationAcquirer()

                rp_engine = route_planner
                if rp_engine is None or not rp_engine.is_initialized:
                    rp_engine = RoutePlanner(
                        road_network_acquirer=r_engine,
                        terrain_lookup=t_engine,
                        weather_acquirer=w_engine,
                        wildfire_predictor=wildfire_predictor,
                        landslide_predictor=landslide_predictor,
                    )
                    rp_engine.load_network_graph()

                homestay_recommender = HomestayRecommender(
                    accommodation_acquirer=a_engine,
                    terrain_lookup=t_engine,
                    weather_acquirer=w_engine,
                    wildfire_predictor=wildfire_predictor,
                    landslide_predictor=landslide_predictor,
                    route_planner=rp_engine,
                )
                homestay_recommender.load_accommodations()
            except Exception as exc:
                logger.error("Dynamic initialization of HomestayRecommender failed: %s", exc)

        if homestay_recommender is None or not homestay_recommender.is_initialized:
            raise HTTPException(
                status_code=503,
                detail="Homestay recommendation engine is unavailable or hazard models not loaded.",
            )

    try:
        response = homestay_recommender.recommend_homestays(request)
        return response

    except Exception as exc:
        logger.error("Homestay recommendation error: %s", exc, exc_info=True)
        raise HTTPException(
            status_code=500,
            detail=f"Homestay recommendation failed: {exc}",
        )


