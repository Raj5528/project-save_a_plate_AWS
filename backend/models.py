from datetime import datetime
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()


class User(db.Model):
    __tablename__ = 'users'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(
        db.String(20), nullable=False
    )  # 'business', 'ngo', 'admin'
    organization_name = db.Column(db.String(150), nullable=False)
    address = db.Column(db.String(255), nullable=False)
    is_verified = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class DailySalesLog(db.Model):
    __tablename__ = 'daily_sales_logs'
    id = db.Column(db.Integer, primary_key=True)
    business_id = db.Column(
        db.Integer, db.ForeignKey('users.id'), nullable=False
    )
    date = db.Column(db.Date, nullable=False)
    promo_active = db.Column(db.Integer, default=0)
    temp_c = db.Column(db.Float, default=22.0)
    is_rainy = db.Column(db.Integer, default=0)
    is_holiday = db.Column(db.Integer, default=0)
    confirmed_bookings = db.Column(db.Integer, default=0)
    food_prepared_kg = db.Column(db.Float, nullable=False)
    food_used_kg = db.Column(db.Float, nullable=False)
    leftover_kg = db.Column(db.Float, nullable=False)


class InventoryItem(db.Model):
    __tablename__ = 'inventory_items'
    id = db.Column(db.Integer, primary_key=True)
    business_id = db.Column(
        db.Integer, db.ForeignKey('users.id'), nullable=False
    )
    ingredient_name = db.Column(db.String(100), nullable=False)
    current_stock_kg = db.Column(db.Float, nullable=False)
    kg_per_kg_food = db.Column(
        db.Float, nullable=False
    )  # Recipe ratio: kg needed per 1 kg prepared dish
    reorder_threshold_kg = db.Column(db.Float, default=10.0)


class SurplusDonation(db.Model):
    __tablename__ = 'surplus_donations'
    id = db.Column(db.Integer, primary_key=True)
    business_id = db.Column(
        db.Integer, db.ForeignKey('users.id'), nullable=False
    )
    ngo_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)
    food_title = db.Column(db.String(150), nullable=False)
    quantity_kg = db.Column(db.Float, nullable=False)
    expiry_time = db.Column(db.String(50), nullable=False)
    pickup_address = db.Column(db.String(255), nullable=False)
    status = db.Column(
        db.String(20), default='available'
    )  # 'available', 'accepted', 'completed'
    created_at = db.Column(db.DateTime, default=datetime.utcnow)