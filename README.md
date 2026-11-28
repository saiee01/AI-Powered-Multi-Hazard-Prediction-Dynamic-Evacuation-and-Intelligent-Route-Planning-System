# AI-Powered Multi-Hazard Prediction, Dynamic Evacuation & Intelligent Route Planning System

An AI-powered disaster management platform designed to predict natural hazards, visualize risk zones, and support safer evacuation planning.

### Key Features
- **Landslide Prediction:** Machine learning-based landslide risk prediction.
- **Wildfire Prediction:** Random Forest-based wildfire risk assessment.
- **Interactive Hazard Map:** Geographic visualization of hazard-prone areas.
- **Evacuation Planning:** Identify safer locations and shelters.
- **Intelligent Route Planning:** Road-network-based evacuation routes that consider hazard risks.
- **Risk Analytics:** Visualize and analyze disaster risk information.
- **Geographical Expansion:** Designed to support expansion across India and other regions.

### Tech Stack
- **Frontend:** React.js
- **Backend:** Python, FastAPI
- **Machine Learning:** Scikit-learn, Random Forest
- **Data Processing:** Pandas, NumPy
- **Mapping:** OpenStreetMap, Leaflet

### Current Scope
Initially developed for Uttarakhand, India, with geographical expansion planned for wider coverage.

### Running Locally
1. Clone the repository.
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Start the backend:
   ```bash
   cd backend
   python -m uvicorn main:app --reload --port 8000
   ```
4. Run the frontend using its configured development command.


### Objective
To leverage artificial intelligence, geospatial data, and intelligent routing to improve disaster preparedness, risk awareness, and emergency evacuation support.
