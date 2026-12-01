import pandas as pd

FEATURES = [
    'day_of_week',
    'promo_active',
    'temp_c',
    'is_rainy',
    'is_holiday',
    'confirmed_bookings',
    'food_used_kg_lag_7',
    'food_used_kg_lag_14',
    'leftover_kg_lag_7',
    'leftover_kg_lag_14',
    'food_prepared_kg_lag_7',
    'stockout_flag_lag_7',
    'used_rolling_mean_7',
    'used_rolling_std_7',
    'leftover_rolling_mean_7',
]


def engineer_features(data: pd.DataFrame) -> pd.DataFrame:
    d = data.copy()
    for col in [
        'food_used_kg',
        'leftover_kg',
        'food_prepared_kg',
        'stockout_flag',
    ]:
        d[f'{col}_lag_7'] = d[col].shift(7)

    d['food_used_kg_lag_14'] = d['food_used_kg'].shift(14)
    d['leftover_kg_lag_14'] = d['leftover_kg'].shift(14)

    d['used_rolling_mean_7'] = d['food_used_kg'].shift(7).rolling(7).mean()
    d['used_rolling_std_7'] = d['food_used_kg'].shift(7).rolling(7).std()
    d['leftover_rolling_mean_7'] = d['leftover_kg'].shift(7).rolling(7).mean()
    return d