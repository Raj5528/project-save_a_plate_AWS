import os
from config import Config
from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from models import User, db
from routes_auth import auth_bp
from routes_donations import donations_bp
from routes_forecast import forecast_bp
from sqlalchemy import text
from werkzeug.security import generate_password_hash


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    CORS(app)
    db.init_app(app)
    JWTManager(app)

    app.register_blueprint(auth_bp)
    app.register_blueprint(forecast_bp)
    app.register_blueprint(donations_bp)

    @app.route('/api/health')
    def health():
        return jsonify(
            {'status': 'Save A Plate Flask API is running!', 'version': '1.0'}
        )

    # Create database tables & seed default Admin account safely across workers
    with app.app_context():
        db.session.execute(text('SELECT pg_advisory_lock(123456)'))
        try:
            db.create_all()
            admin_email = os.environ.get(
                'ADMIN_EMAIL', 'admin@saveaplate.com'
            )
            admin_password = os.environ.get('ADMIN_PASSWORD', 'admin123')

            if not User.query.filter_by(role='admin').first():
                admin = User(
                    name='Platform Admin',
                    email=admin_email,
                    password_hash=generate_password_hash(admin_password),
                    role='admin',
                    organization_name='Save A Plate HQ',
                    address='Cloud Operations',
                    is_verified=True,
                )
                db.session.add(admin)
                db.session.commit()
        finally:
            db.session.execute(text('SELECT pg_advisory_unlock(123456)'))
            db.session.commit()

    return app


app = create_app()

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)