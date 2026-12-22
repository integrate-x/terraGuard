from pathlib import Path
import pandas as pd

file_path = Path(r"F:\terraguard-lite\data\raw\inventories\GSI_Landslide_Inventory_2026-12-22.xlsx")
out_path = Path(r"F:\terraguard-lite\data\processed\ekh_positives_clean.csv")
out_path.parent.mkdir(parents=True, exist_ok=True)

df = pd.read_excel(file_path, sheet_name="Landslide Inventory", header=4)

df.columns = [str(c).strip().upper().replace(" ", "_") for c in df.columns]
print("Columns:", list(df.columns))
print("Raw rows:", len(df))

lat_col = next(c for c in df.columns if "LAT" in c)
lon_col = next(c for c in df.columns if "LON" in c)

df[lat_col] = pd.to_numeric(df[lat_col], errors="coerce")
df[lon_col] = pd.to_numeric(df[lon_col], errors="coerce")

clean = df.dropna(subset=[lat_col, lon_col]).copy()
clean = clean[
    clean[lat_col].between(25.05, 25.75) &
    clean[lon_col].between(91.25, 92.20)
].copy()

clean["LAT_GRID"] = clean[lat_col].round(4)
clean["LON_GRID"] = clean[lon_col].round(4)
clean = clean.drop_duplicates(subset=["LAT_GRID", "LON_GRID"]).drop(columns=["LAT_GRID", "LON_GRID"])

clean = clean.rename(columns={lat_col: "latitude", lon_col: "longitude"})
clean["label"] = 1

print("Clean unique rows inside East Khasi Hills:", len(clean))
print("Lat range:", clean["latitude"].min(), "to", clean["latitude"].max())
print("Lon range:", clean["longitude"].min(), "to", clean["longitude"].max())
print("\nSample rows:")
print(clean.head(3))

clean.to_csv(out_path, index=False)
print("\nSaved to:", out_path)