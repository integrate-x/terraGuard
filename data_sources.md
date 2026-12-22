# TerraGuard Lite — Data Sources, Licenses & Citations

Pilot area: **East Khasi Hills, Meghalaya, India**. All raster/gridded layers are accessed via Google Earth Engine; only derived artifacts are committed to this repository (`data/raw/*` is gitignored).

## Dataset Manifest

| Dataset | Earth Engine ID / Source | Role in Pipeline | Resolution / Coverage | License / Terms | Citation / DOI |
| :--- | :--- | :--- | :--- | :--- | :--- |
| GSI Bhusanket landslide inventory | GSI / NLFC Bhusanket portal | Positive landslide training points (`ekh_positives_clean.csv`, 388 filtered points) | Point inventory | Public GSI/NLFC portal; verify portal terms before commercial redistribution | Geological Survey of India (GSI), National Landslide Forecasting Centre (NLFC), Bhusanket portal |
| SRTM 30 m DEM (V3) | `USGS/SRTMGL1_003` | Static terrain features (elevation, slope, aspect, etc.) | ~30 m (1 arc-second) | NASA JPL Image Use Policy (generally usable for any purpose without prior permission unless noted) | Farr, T. G., et al. (2007). *Rev. Geophys.*, 45, RG2004. https://doi.org/10.1029/2005RG000183 |
| Sentinel-2 Surface Reflectance | `COPERNICUS/S2_SR_HARMONIZED` | Static NDVI vegetation baseline | 10–20 m Level-2A | Copernicus Sentinel Data Terms and Conditions (use modified-Copernicus attribution for derived outputs) | European Union / ESA Copernicus Sentinel-2 MSI Level-2A |
| SoilGrids 250 m v2.0 (Clay) | `projects/soilgrids-isric/clay_mean` | Static soil clay fraction (g/kg) | 250 m | **CC BY 4.0** | Poggio, L., et al. (2021). *SOIL*, 7, 217–240. https://doi.org/10.5194/soil-7-217-2021 ; Dataset DOI: https://doi.org/10.17027/isric-soilgrids.713396fa-1687-11ea-a7c0-a0481ca9e724 |
| NASA GPM IMERG V07 | `NASA/GPM_L3/IMERG_V07` | Near-real-time / storm rainfall hazard | 0.1° (~11.1 km), half-hourly | Freely available for public use (NASA GPM) | NASA GES DISC, GPM IMERG V07. https://doi.org/10.5067/GPM/IMERG/3B-HH/07 ; Late run: https://doi.org/10.5067/GPM/IMERG/3B-HH-L/07 |
| CHIRPS v3 Daily RNL | `UCSB-CHC/CHIRPS/V3/DAILY_RNL` | Long-term rainfall & drought/SPI context | 0.05° (~4.8 km), daily, 1981–present | Copyright waived / public domain (UCSB Climate Hazards Center) | Funk, C., Peterson, P., Harrison, L., et al. (2026). *Sci. Data*, 13, 718. https://doi.org/10.1038/s41597-026-07096-4 |
| MODIS Terra NDVI (V6.1) | `MODIS/061/MOD13Q1` | Dynamic vegetation/drought overlay | 250 m, 16-day composite | No restrictions on subsequent use, sale, or redistribution (LP DAAC) | Didan, K. (2021). *MOD13Q1 V061*. NASA LP DAAC. https://doi.org/10.5067/MODIS/MOD13Q1.061 |
| MERIT Hydro v1.0.1 | `MERIT/Hydro/v1_0_1` | Hydrography, drainage & flood overlay | 3 arc-second (~90 m) | Dual license: **CC-BY-NC 4.0** (non-commercial) or **ODbL 1.0** | Yamazaki, D., et al. (2019). *Water Resour. Res.*, 55, 5053–5073. https://doi.org/10.1029/2019WR024873 |
| JRC Global Surface Water v1.4 | `JRC/GSW1_4/GlobalSurfaceWater` | Surface water occurrence & flood overlay | 30 m (1984–2021) | Copernicus Programme — free without restriction; credit **"Source: EC JRC/Google"** on published maps | Pekel, J.-F., Cottam, A., Gorelick, N., & Belward, A. S. (2016). *Nature*, 540, 418–422. https://doi.org/10.1038/nature20584 |
| WorldPop Global Population (R2025A) | `WorldPop/GP/100m/R2025A/v1/pop` | Population exposure (year = 2025) | ~100 m (92.77 m GSD) | **CC BY 4.0** | Bondarenko, M., et al. (2025). WorldPop, University of Southampton. https://doi.org/10.5258/SOTON/WP00839 |
| GHSL Built-up Surface (P2023A) | `JRC/GHSL/P2023A/GHS_BUILT_S/2020` | Built-up area exposure (m²/cell, 2020 epoch) | 100 m | Open and free data (EC JRC); reuse authorized with acknowledgement | Pesaresi, M., et al. (2024). *Int. J. Digital Earth*, 17(1). https://doi.org/10.1080/17538947.2024.2390454 ; Dataset DOI: https://doi.org/10.2905/9F06F36F-4B11-47EC-ABB0-4F8B7B1D72EA |

## Basemap & Reference Sources
- **Interactive map basemaps:** Esri World Imagery (Satellite) and Esri World Topo rendered via Folium in `outputs/ekh_risk_map_v4.html`.
- **Regional hazard context:** NRSC/ISRO *Landslide Atlas of India* (February 2023, covering 1998–2022 records).

## Licensing & Redistribution Notes
- **MERIT Hydro:** Choose **CC-BY-NC 4.0** for academic/non-commercial use or **ODbL 1.0** otherwise. Do not redistribute the raw MERIT Hydro dataset in whole in its original format without written permission from the authors.
- **JRC Global Surface Water:** Include `"Source: EC JRC/Google"` on any published or web-rendered maps displaying GSW layers.
- **GSI Bhusanket:** Keep raw inventory exports under `data/raw/` (gitignored) rather than redistributing them directly in the repository.

## Known Dataset Limitations & v2 Upgrade Notes
- **Terra MODIS retirement:** Terra MODIS data acquisitions ceased on 1 December 2026. For live/ongoing v2 NDVI monitoring, migrate from `MODIS/061/MOD13Q1` to VIIRS equivalents (`VJ213A1` primary or `VJ113A1` secondary).
- **GPM IMERG V07 status:** No `permanent` IMERG V07 products are available beyond 30 September 2025 ahead of NASA's transition to V08; check V08 availability before productionizing live rainfall ingestion.
- **CHIRPS v3 latency:** Preliminary daily CHIRPS v3 relies on IMERG data during ERA5's 5–6 day lag.
- **JRC GSW v1.4:** Versions 1.2–1.4 had a consistency issue in added post-v1.0 years of the `Occurrence` layer (reprocessed in GSW v1.5, covering 1984–2024). In Earth Engine, the `occurrence` band mask equals the band value, which can double-count partial occurrence if not handled explicitly.
- **SoilGrids 2.0:** Values are statistical model predictions (Quantile Random Forest) rather than direct field measurements; local accuracy depends on soil profile density.
- **MERIT Hydro:** Each pixel assumes a single downstream flow direction, so channel bifurcations and river/lake separations are simplified.
