from features import FEATURES, engineer_features
import joblib
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error

print('Loading dataset...')
df = pd.read_csv('restaurant_history_120days.csv')
df['date'] = pd.to_datetime(df['date'])
df = df.sort_values('date').reset_index(drop=True)

model_df = engineer_features(df).dropna().reset_index(drop=True)
targets = ['food_used_kg', 'leftover_kg']

# Validate on the last 14 days
train_df = model_df.iloc[:-14]
val_df = model_df.iloc[-14:]

model = RandomForestRegressor(
    n_estimators=200, max_depth=6, min_samples_leaf=3, random_state=42
)
model.fit(train_df[FEATURES], train_df[targets])

val_preds = model.predict(val_df[FEATURES])
print(
    'Food Used Avg Error:    '
    f" {mean_absolute_error(val_df['food_used_kg'], val_preds[:, 0]):.2f} kg"
)
print(
    'Leftover Food Avg Error:'
    f" {mean_absolute_error(val_df['leftover_kg'], val_preds[:, 1]):.2f} kg"
)

# Train on 100% of data and save
model.fit(model_df[FEATURES], model_df[targets])
joblib.dump(model, 'restaurant_forecast_model.pkl')
print('Success! Saved trained model to restaurant_forecast_model.pkl')