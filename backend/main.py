from contextlib import asynccontextmanager
from pathlib import Path
from typing import Dict, Any
import json
import warnings

import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

ROOT_DIR = Path(__file__).resolve().parent.parent
MODEL_PATH = ROOT_DIR / "models" / "ekh_xgb_v1.joblib"
GRID_PATH = ROOT_DIR / "data" / "processed" / "ekh_risk_grid.geojson"

state: Dict[str, Any] = {}


@asynccontextmanager
async def lifespan(app: FastAPI):
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        bundle = joblib.load(MODEL_PATH)
    model = bundle["model"]
    if hasattr(model, "named_steps"):
        for step in model.named_steps.values():
            if hasattr(step, "_fit_dtype") and not hasattr(step, "_fill_dtype"):
                step._fill_dtype = step._fit_dtype
    state["model"] = model
    state["features"] = bundle["features"]
    with open(GRID_PATH, "r", encoding="utf-8") as f:
        state["grid"] = json.load(f)
    yield
    state.clear()


app = FastAPI(title="TerraGuard Lite API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class PredictionInput(BaseModel):
    elevation: float
    slope: float
    aspect_sin: float
    aspect_cos: float
    ndvi: float
    soil_clay: float


@app.get("/health")
def health():
    return {
        "status": "ok",
        "model_loaded": "model" in state,
        "features": state.get("features", []),
        "grid_cells": len(state.get("grid", {}).get("features", [])),
    }


@app.get("/grid")
def get_grid():
    if "grid" not in state:
        raise HTTPException(status_code=503, detail="Grid not loaded")
    return state["grid"]


@app.get("/summary")
def get_summary():
    features = state.get("grid", {}).get("features", [])
    risk_counts: Dict[str, int] = {}
    total_pop = 0.0
    total_built_ha = 0.0

    for feat in features:
        props = feat.get("properties", {})
        level = props.get("ls_risk_level") or props.get("risk_level") or "Unknown"
        risk_counts[level] = risk_counts.get(level, 0) + 1
        total_pop += float(props.get("population_2025") or 0.0)
        total_built_ha += float(props.get("built_area_ha") or 0.0)

    return {
        "total_cells": len(features),
        "risk_level_counts": risk_counts,
        "total_population_2025": round(total_pop, 1),
        "total_built_area_ha": round(total_built_ha, 2),
    }


@app.post("/predict")
def predict(data: PredictionInput):
    model = state["model"]
    feature_cols = state["features"]
    df = pd.DataFrame([data.model_dump()])[feature_cols]
    prob = float(model.predict_proba(df)[0][1])

    if prob >= 0.7:
        risk_level = "Very High"
    elif prob >= 0.5:
        risk_level = "High"
    elif prob >= 0.3:
        risk_level = "Moderate"
    else:
        risk_level = "Low"

    return {
        "susceptibility_probability": round(prob, 4),
        "risk_level": risk_level,
    }


