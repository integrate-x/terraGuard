import pandas as pd

pd.set_option("display.max_columns", None)
pd.set_option("display.width", 200)

df = pd.read_csv(r"F:\terraguard-lite\data\processed\ekh_positives_clean.csv")

print("Total clean rows:", len(df))
print("Columns:", list(df.columns))
print("Lat range:", round(df["latitude"].min(), 4), "to", round(df["latitude"].max(), 4))
print("Lon range:", round(df["longitude"].min(), 4), "to", round(df["longitude"].max(), 4))

dates = pd.to_datetime(df["HISTORY"], errors="coerce", dayfirst=True, format="mixed")
print("Rows with exact dates:", dates.notna().sum())
print("Year counts:")
print(dates.dt.year.value_counts().sort_index())
print("\nFirst 2 rows:")
print(df.head(2))