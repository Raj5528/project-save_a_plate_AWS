import os

BASE_DIR = os.path.abspath(os.path.dirname(__file__))


class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY', 'save-a-plate-super-secret-key')
    JWT_SECRET_KEY = os.environ.get(
        'JWT_SECRET_KEY', 'save-a-plate-jwt-secret-2026'
    )

    # Uses local SQLite by default so you can run immediately without MySQL setup.
    # In production (AWS RDS MySQL), set DATABASE_URL="mysql+pymysql://user:pass@host:3306/saveaplate"
    SQLALCHEMY_DATABASE_URI = os.environ.get(
        'DATABASE_URL', f"sqlite:///{os.path.join(BASE_DIR, 'saveaplate.db')}"
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False