# TerraGuard Lite

Multi-hazard landslide susceptibility, rainfall-triggered hazard, flood/drought overlay, and population exposure prototype for East Khasi Hills, Meghalaya.

## Repository Structure
- `notebooks/disaster_detection.ipynb` — End-to-end Google Earth Engine + Colab pipeline
- `data/processed/ekh_features_v1.csv` — Sampled training points (772 rows: 388 non-landslide, 384 landslide)
- `data/processed/ekh_risk_grid.geojson` — Cell-averaged multi-hazard and exposure risk grid (2,240 cells)
- `models/ekh_rf_v1.joblib` — Trained Random Forest pipeline
- `models/ekh_xgb_v1.joblib` — Trained XGBoost pipeline
- `outputs/ekh_risk_map_v4.html` — Interactive Folium map (Esri Satellite & Esri World Topo)

## Data Sources
- Landslides: GSI Bhusanket inventory (388 clean positive points in East Khasi Hills)
- Terrain & soil: SRTM 30 m DEM, Sentinel-2 SR (`COPERNICUS/S2_SR_HARMONIZED`), SoilGrids (`projects/soilgrids-isric/clay_mean`)
- Rainfall & hazard overlays: NASA GPM IMERG V07, CHIRPS v3 (`UCSB-CHC/CHIRPS/V3/DAILY_RNL`), MODIS NDVI (`MODIS/061/MOD13Q1`), MERIT Hydro (`MERIT/Hydro/v1_0_1`), JRC Global Surface Water (`JRC/GSW1_4/GlobalSurfaceWater`)
- Exposure: WorldPop 2025 (`WorldPop/GP/100m/R2025A/v1/pop`), GHSL Built-up Surface (`JRC/GHSL/P2023A/GHS_BUILT_S/2020`)

## 5-Fold Cross-Validation Results
| Model | Split | ROC-AUC | PR-AUC | F1 | Recall | Precision |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| Random Forest | Random | 0.868 | 0.857 | 0.777 | 0.761 | 0.797 |
| Random Forest | Spatial (5.5 km blocks) | 0.859 | 0.844 | 0.770 | 0.758 | 0.783 |
| XGBoost | Random | 0.875 | 0.873 | 0.799 | 0.797 | 0.802 |
| XGBoost | Spatial (5.5 km blocks) | 0.864 | 0.858 | 0.778 | 0.766 | 0.792 |

## Exposure Summary (31 May 2025 Scenario, Full Bounding Box)
- Total population in bounding box: 1,679,997 (built-up area: 4,265.4 ha)
- Population in High / Very High monsoon landslide hazard: 92,813 (276.1 ha built-up)
- Population in High / Very High flood overlay: 556,908
- Landslide risk cell counts: Low 1,590 | Moderate 422 | High 185 | Very High 43

## Running the Notebook
1. Open `notebooks/disaster_detection.ipynb` in Google Colab.
2. Provide your Google Earth Engine Cloud Project ID when prompted (or set `GEE_PROJECT_ID`).
3. Run cells 1 through 5 in order.
