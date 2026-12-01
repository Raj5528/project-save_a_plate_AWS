from datetime import datetime
import io
import os
from flask import Blueprint, Response, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required
import joblib
from ml.features import FEATURES, engineer_features
from models import DailySalesLog, InventoryItem, db
import numpy as np
import pandas as pd

forecast_bp = Blueprint('forecast', __name__, url_prefix='/api/forecast')

BASE_DIR = os.path.abspath(os.path.dirname(__file__))
MODEL_PATH = os.path.join(BASE_DIR, 'ml', 'restaurant_forecast_model.pkl')
CSV_PATH = os.path.join(BASE_DIR, 'ml', 'restaurant_history_120days.csv')

model = joblib.load(MODEL_PATH)

SCALE_MULTIPLIERS = {
    'small': 0.45,   # ~35-40 kg/day dhaba / cafe
    'medium': 1.0,   # ~80-90 kg/day standard restaurant
    'large': 2.1,    # ~175-190 kg/day large kitchen / banquet
}


@forecast_bp.route('/predict', methods=['POST'])
@jwt_required(optional=True)
def predict_week():
    data = request.get_json() or {}
    days_input = data.get('days', [])
    kitchen_size = data.get('kitchen_size', 'medium')
    if not days_input:
        return jsonify({'error': 'No forecast days provided'}), 400

    identity = get_jwt_identity()
    user_logs = []
    if identity:
        user_logs = (
            DailySalesLog.query.filter_by(business_id=int(identity))
            .order_by(DailySalesLog.date.asc())
            .all()
        )

    data_source = 'baseline_template'
    scale_factor = SCALE_MULTIPLIERS.get(kitchen_size, 1.0)

    if len(user_logs) >= 7:
        data_source = 'restaurant_custom_data'
        scale_factor = 1.0
        history_df = pd.DataFrame([
            {
                'date': pd.to_datetime(l.date),
                'day_of_week': pd.to_datetime(l.date).dayofweek,
                'promo_active': l.promo_active,
                'temp_c': l.temp_c,
                'is_rainy': l.is_rainy,
                'is_holiday': l.is_holiday,
                'confirmed_bookings': l.confirmed_bookings,
                'food_prepared_kg': l.food_prepared_kg,
                'food_used_kg': l.food_used_kg,
                'leftover_kg': l.leftover_kg,
                'stockout_flag': 1 if l.leftover_kg == 0 else 0,
            }
            for l in user_logs[-21:]
        ])
    else:
        history_df = pd.read_csv(CSV_PATH)
        history_df['date'] = pd.to_datetime(history_df['date'])
        history_df = history_df.sort_values('date').tail(21).reset_index(drop=True)
        for col in ['food_prepared_kg', 'food_used_kg', 'leftover_kg']:
            if col in history_df.columns:
                history_df[col] = history_df[col] * scale_factor

    future_rows = []
    for item in days_input:
        dt = pd.to_datetime(item['date'])
        future_rows.append({
            'date': dt,
            'day_of_week': dt.dayofweek,
            'promo_active': int(item.get('promo_active', 0)),
            'temp_c': float(item.get('temp_c', 26.0)),
            'is_rainy': int(item.get('is_rainy', 0)),
            'is_holiday': int(item.get('is_holiday', 0)),
            'confirmed_bookings': int(item.get('confirmed_bookings', 15)),
            'food_prepared_kg': np.nan,
            'food_used_kg': np.nan,
            'leftover_kg': np.nan,
            'stockout_flag': np.nan,
        })
    future_df = pd.DataFrame(future_rows)

    combined = pd.concat([history_df, future_df], ignore_index=True)
    featured = engineer_features(combined).iloc[-len(future_df):]
    preds = model.predict(featured[FEATURES])

    results = []
    total_recommended_prep = 0.0
    for i, row in future_df.iterrows():
        pred_used = round(max(1.0, float(preds[i][0]) * scale_factor), 2)
        pred_leftover = round(max(0.5, float(preds[i][1]) * scale_factor), 2)
        rec_prep = round(pred_used * 1.05, 2)
        total_recommended_prep += rec_prep
        results.append({
            'date': row['date'].strftime('%Y-%m-%d'),
            'day_name': row['date'].strftime('%A'),
            'predicted_used_kg': pred_used,
            'predicted_leftover_kg': pred_leftover,
            'recommended_prep_kg': rec_prep,
        })

    return jsonify({
        'forecast': results,
        'weekly_total_prep_kg': round(total_recommended_prep, 2),
        'data_source': data_source,
    })


@forecast_bp.route('/upload-csv', methods=['POST'])
@jwt_required()
def upload_history_csv():
    business_id = int(get_jwt_identity())
    if 'file' not in request.files:
        return jsonify({'error': 'No file attached'}), 400

    file = request.files['file']
    filename = (file.filename or '').lower()

    try:
        if filename.endswith('.xlsx') or filename.endswith('.xls'):
            df = pd.read_excel(file)
        else:
            df = pd.read_csv(file)
    except Exception as e:
        return jsonify({'error': f'Could not read file: {str(e)}'}), 400

    required_cols = {'date', 'food_prepared_kg', 'food_used_kg'}
    if not required_cols.issubset(set(df.columns)):
        return jsonify({
            'error': f'Missing required columns: {", ".join(sorted(required_cols))}'
        }), 400

    # Replace previous logs for this restaurant with newly uploaded history
    DailySalesLog.query.filter_by(business_id=business_id).delete()

    rows_added = 0
    for _, row in df.iterrows():
        dt = pd.to_datetime(row['date']).date()
        prep = float(row['food_prepared_kg'])
        used = float(row['food_used_kg'])
        leftover = round(max(0.0, prep - used), 2)

        log = DailySalesLog(
            business_id=business_id,
            date=dt,
            promo_active=int(row.get('promo_active', 0)),
            temp_c=float(row.get('temp_c', 25.0)),
            is_rainy=int(row.get('is_rainy', 0)),
            is_holiday=int(row.get('is_holiday', 0)),
            confirmed_bookings=int(row.get('confirmed_bookings', 15)),
            food_prepared_kg=prep,
            food_used_kg=used,
            leftover_kg=leftover,
        )
        db.session.add(log)
        rows_added += 1

    db.session.commit()
    return jsonify({
        'message': f'Uploaded {rows_added} days of kitchen records! AI chart updated.',
        'rows_imported': rows_added,
    })


@forecast_bp.route('/sample-csv', methods=['GET'])
def download_sample_csv():
    sample_df = pd.read_csv(CSV_PATH).tail(30)
    keep_cols = [
        'date',
        'food_prepared_kg',
        'food_used_kg',
        'promo_active',
        'temp_c',
        'is_rainy',
        'is_holiday',
        'confirmed_bookings',
    ]
    sample_df = sample_df[[c for c in keep_cols if c in sample_df.columns]]
    buf = io.StringIO()
    sample_df.to_csv(buf, index=False)
    return Response(
        buf.getvalue(),
        mimetype='text/csv',
        headers={'Content-Disposition': 'attachment; filename=sample_30day_kitchen_history.csv'},
    )


@forecast_bp.route('/inventory', methods=['GET', 'POST'])
@jwt_required()
def manage_inventory():
    business_id = int(get_jwt_identity())

    if request.method == 'POST':
        data = request.get_json()
        item = InventoryItem(
            business_id=business_id,
            ingredient_name=data['ingredient_name'],
            current_stock_kg=float(data['current_stock_kg']),
            kg_per_kg_food=float(data['kg_per_kg_food']),
            reorder_threshold_kg=float(data.get('reorder_threshold_kg', 10.0)),
        )
        db.session.add(item)
        db.session.commit()
        return jsonify({'message': 'Ingredient added'}), 201

    weekly_prep_kg = float(request.args.get('weekly_prep_kg', 550.0))
    items = InventoryItem.query.filter_by(business_id=business_id).all()

    output = []
    for item in items:
        needed_kg = round(weekly_prep_kg * item.kg_per_kg_food, 2)
        shortfall = round(max(0.0, needed_kg - item.current_stock_kg), 2)
        output.append({
            'id': item.id,
            'ingredient_name': item.ingredient_name,
            'current_stock_kg': item.current_stock_kg,
            'kg_per_kg_food': item.kg_per_kg_food,
            'weekly_needed_kg': needed_kg,
            'recommended_restock_kg': shortfall,
            'low_stock_alert': (
                item.current_stock_kg <= item.reorder_threshold_kg
                or shortfall > 0
            ),
        })
    return jsonify(output)


@forecast_bp.route('/logs', methods=['GET', 'POST'])
@jwt_required()
def sales_logs():
    business_id = int(get_jwt_identity())

    if request.method == 'POST':
        data = request.get_json()
        prep = float(data['food_prepared_kg'])
        used = float(data['food_used_kg'])
        leftover = round(max(0.0, prep - used), 2)

        log = DailySalesLog(
            business_id=business_id,
            date=datetime.strptime(data['date'], '%Y-%m-%d').date(),
            promo_active=int(data.get('promo_active', 0)),
            temp_c=float(data.get('temp_c', 22.0)),
            is_rainy=int(data.get('is_rainy', 0)),
            is_holiday=int(data.get('is_holiday', 0)),
            confirmed_bookings=int(data.get('confirmed_bookings', 15)),
            food_prepared_kg=prep,
            food_used_kg=used,
            leftover_kg=leftover,
        )
        db.session.add(log)
        db.session.commit()
        return (
            jsonify({'message': 'Daily log saved', 'leftover_kg': leftover}),
            201,
        )

    logs = (
        DailySalesLog.query.filter_by(business_id=business_id)
        .order_by(DailySalesLog.date.desc())
        .limit(30)
        .all()
    )
    return jsonify([
        {
            'id': l.id,
            'date': l.date.strftime('%Y-%m-%d'),
            'food_prepared_kg': l.food_prepared_kg,
            'food_used_kg': l.food_used_kg,
            'leftover_kg': l.leftover_kg,
        }
        for l in logs
    ])