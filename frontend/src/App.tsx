import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const API_BASE = import.meta.env.VITE_API_BASE || "http://127.0.0.1:8000";

interface Summary {
  total_cells: number;
  risk_level_counts: Record<string, number>;
  total_population_2025: number;
  total_built_area_ha: number;
}

interface PredictResult {
  susceptibility_probability: number;
  risk_level: string;
}

const DEFAULT_FORM = {
  elevation: 1500,
  slope: 32,
  aspect_sin: 0.5,
  aspect_cos: -0.8,
  ndvi: 0.45,
  soil_clay: 280,
};

function getColor(props: Record<string, any>): string {
  return props.ls_risk_color || props.color || "#64748b";
}

export default function App() {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  const [summary, setSummary] = useState<Summary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [prediction, setPrediction] = useState<PredictResult | null>(null);
  const [predicting, setPredicting] = useState(false);

  // Initialize Leaflet map and fetch /summary + /grid
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current).setView([25.4, 91.75], 10);
    mapRef.current = map;

    const topo = L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
      { attribution: "Tiles &copy; Esri" }
    ).addTo(map);

    const satellite = L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      { attribution: "Tiles &copy; Esri" }
    );

    L.control.layers({ "Esri Topo": topo, "Esri Satellite": satellite }).addTo(map);

    let cancelled = false;
    Promise.all([
      fetch(`${API_BASE}/summary`).then((r) => r.json()),
      fetch(`${API_BASE}/grid`).then((r) => r.json()),
    ])
      .then(([summaryData, gridData]) => {
        if (cancelled) return;
        setSummary(summaryData);

        const geoLayer = L.geoJSON(gridData, {
          style: (feature) => {
            const p = (feature?.properties || {}) as Record<string, any>;
            return {
              color: "#1e293b",
              weight: 0.3,
              fillColor: getColor(p),
              fillOpacity: 0.65,
            };
          },
          onEachFeature: (feature, layer) => {
            const p = (feature.properties || {}) as Record<string, any>;
            const riskLevel = p.ls_risk_level ?? p.risk_level ?? "N/A";
            const prob = p.probability != null ? Number(p.probability).toFixed(3) : "N/A";
            const pop = p.population_2025 != null ? Math.round(Number(p.population_2025)).toLocaleString() : "N/A";
            const elev = p.elevation != null ? `${Math.round(Number(p.elevation))} m` : "N/A";
            const slope = p.slope != null ? `${Number(p.slope).toFixed(1)}°` : "N/A";
            const rain = p.rain_24h_may31 != null ? `${Number(p.rain_24h_may31).toFixed(1)} mm` : "N/A";

            layer.bindPopup(
              `<div style="font-family: sans-serif; font-size: 13px; line-height: 1.5;">
                <strong>Cell ${p.cell_id ?? ""}</strong><br/>
                <b>Risk:</b> ${riskLevel}<br/>
                <b>Susceptibility:</b> ${prob}<br/>
                <b>Elevation / Slope:</b> ${elev} / ${slope}<br/>
                <b>24h Rain (May 31):</b> ${rain}<br/>
                <b>Pop (2025):</b> ${pop}
              </div>`
            );
          },
        }).addTo(map);

        map.fitBounds(geoLayer.getBounds(), { padding: [16, 16] });
      })
      .catch((err) => setError(`Could not reach FastAPI backend: ${err.message}`));

    return () => {
      cancelled = true;
      map.remove();
      mapRef.current = null;
    };
  }, []);

  async function handlePredict(e: React.FormEvent) {
    e.preventDefault();
    setPredicting(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setPrediction(await res.json());
    } catch (err: any) {
      setError(`Prediction failed: ${err.message}`);
    } finally {
      setPredicting(false);
    }
  }

  return (
    <div style={{ display: "flex", height: "100vh", width: "100vw", fontFamily: "system-ui, sans-serif" }}>
      {/* Sidebar */}
      <aside
        style={{
          width: 340,
          padding: 16,
          overflowY: "auto",
          borderRight: "1px solid #e2e8f0",
          background: "#f8fafc",
          color: "#0f172a",
          boxSizing: "border-box",
        }}
      >
        <h2 style={{ margin: "0 0 4px" }}>TerraGuard Lite</h2>
        <p style={{ margin: "0 0 16px", fontSize: 13, color: "#475569" }}>
          East Khasi Hills, Meghalaya · Multi-Hazard Risk
        </p>

        {error && (
          <div style={{ padding: 10, marginBottom: 12, background: "#fee2e2", color: "#991b1b", borderRadius: 6, fontSize: 13 }}>
            {error}
          </div>
        )}

        {/* Summary KPIs */}
        {summary && (
          <section style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: 14, margin: "0 0 8px" }}>District Summary</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, fontSize: 12 }}>
              <div style={{ background: "#fff", padding: 10, borderRadius: 6, border: "1px solid #e2e8f0" }}>
                <div style={{ color: "#64748b" }}>Grid Cells</div>
                <div style={{ fontSize: 16, fontWeight: 600 }}>{summary.total_cells.toLocaleString()}</div>
              </div>
              <div style={{ background: "#fff", padding: 10, borderRadius: 6, border: "1px solid #e2e8f0" }}>
                <div style={{ color: "#64748b" }}>Pop (2025)</div>
                <div style={{ fontSize: 16, fontWeight: 600 }}>{Math.round(summary.total_population_2025).toLocaleString()}</div>
              </div>
              <div style={{ background: "#fff", padding: 10, borderRadius: 6, border: "1px solid #e2e8f0", gridColumn: "1 / -1" }}>
                <div style={{ color: "#64748b" }}>Built-up Area</div>
                <div style={{ fontSize: 16, fontWeight: 600 }}>{summary.total_built_area_ha.toLocaleString()} ha</div>
              </div>
            </div>
            <div style={{ marginTop: 8, background: "#fff", padding: 10, borderRadius: 6, border: "1px solid #e2e8f0", fontSize: 12 }}>
              <div style={{ color: "#64748b", marginBottom: 4 }}>Risk Level Counts</div>
              {Object.entries(summary.risk_level_counts).map(([lvl, cnt]) => (
                <div key={lvl} style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>{lvl}</span>
                  <strong>{cnt}</strong>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Single-point XGBoost Predictor */}
        <section>
          <h3 style={{ fontSize: 14, margin: "0 0 8px" }}>Single-Point Prediction</h3>
          <form onSubmit={handlePredict} style={{ display: "grid", gap: 8, fontSize: 12 }}>
            {(Object.keys(DEFAULT_FORM) as Array<keyof typeof DEFAULT_FORM>).map((key) => (
              <label key={key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>{key}</span>
                <input
                  type="number"
                  step="any"
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: parseFloat(e.target.value) || 0 })}
                  style={{ width: 120, padding: "4px 6px", borderRadius: 4, border: "1px solid #cbd5e1" }}
                />
              </label>
            ))}
            <button
              type="submit"
              disabled={predicting}
              style={{
                marginTop: 6,
                padding: "8px 12px",
                background: "#0f172a",
                color: "#fff",
                border: "none",
                borderRadius: 6,
                cursor: "pointer",
                fontWeight: 600,
              }}
            >
              {predicting ? "Predicting..." : "Predict Susceptibility"}
            </button>
          </form>

          {prediction && (
            <div style={{ marginTop: 12, padding: 10, background: "#fff", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: 13 }}>
              <div>
                <b>Probability:</b> {(prediction.susceptibility_probability * 100).toFixed(1)}%
              </div>
              <div>
                <b>Risk Level:</b> {prediction.risk_level}
              </div>
            </div>
          )}
        </section>
      </aside>

      {/* Map */}
      <main style={{ flex: 1, position: "relative" }}>
        <div ref={mapContainerRef} style={{ height: "100%", width: "100%" }} />
      </main>
    </div>
  );
}


