from flask import Blueprint, jsonify, request
from flask_jwt_extended import (
    create_access_token,
    get_jwt,
    get_jwt_identity,
    jwt_required,
)
from models import User, db
from werkzeug.security import check_password_hash, generate_password_hash

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')
from models import SurplusDonation, User, db

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Email already registered'}), 400

    role = data.get('role', 'business').lower()
    if role not in ['business', 'ngo', 'admin']:
        return jsonify({'error': 'Invalid role'}), 400

    # Auto-verify admins and businesses; NGOs require admin verification
    is_verified = True if role in ['admin', 'business'] else False

    user = User(
        name=data['name'],
        email=data['email'],
        password_hash=generate_password_hash(data['password']),
        role=role,
        organization_name=data.get('organization_name', data['name']),
        address=data.get('address', 'Not specified'),
        is_verified=is_verified,
    )
    db.session.add(user)
    db.session.commit()

    return (
        jsonify({
            'message': 'Registration successful',
            'user': {
                'id': user.id,
                'name': user.name,
                'role': user.role,
                'is_verified': user.is_verified,
            },
        }),
        201,
    )


@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    user = User.query.filter_by(email=data['email']).first()

    if not user or not check_password_hash(user.password_hash, data['password']):
        return jsonify({'error': 'Invalid email or password'}), 401

    token = create_access_token(
        identity=str(user.id),
        additional_claims={'role': user.role, 'is_verified': user.is_verified},
    )
    return jsonify({
        'access_token': token,
        'user': {
            'id': user.id,
            'name': user.name,
            'email': user.email,
            'role': user.role,
            'organization_name': user.organization_name,
            'address': user.address,
            'is_verified': user.is_verified,
        },
    })


@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def get_current_user():
    user_id = int(get_jwt_identity())
    user = User.query.get_or_404(user_id)
    return jsonify({
        'id': user.id,
        'name': user.name,
        'email': user.email,
        'role': user.role,
        'organization_name': user.organization_name,
        'address': user.address,
        'is_verified': user.is_verified,
    })


@auth_bp.route('/users', methods=['GET'])
@jwt_required()
def list_users():
    claims = get_jwt()
    if claims.get('role') != 'admin':
        return jsonify({'error': 'Admin access required'}), 403

    users = User.query.order_by(User.id.desc()).all()
    return jsonify([
        {
            'id': u.id,
            'name': u.name,
            'email': u.email,
            'role': u.role,
            'organization_name': u.organization_name,
            'address': u.address,
            'is_verified': u.is_verified,
        }
        for u in users
    ])


@auth_bp.route('/verify/<int:user_id>', methods=['PATCH'])
@jwt_required()
def verify_user(user_id):
    claims = get_jwt()
    if claims.get('role') != 'admin':
        return jsonify({'error': 'Admin access required'}), 403

    user = User.query.get_or_404(user_id)
    user.is_verified = not user.is_verified
    db.session.commit()
    state = 'verified' if user.is_verified else 'unverified'
    return jsonify({
        'message': f'{user.organization_name} marked as {state}',
        'is_verified': user.is_verified,
    })
@auth_bp.route('/users/<int:user_id>', methods=['DELETE'])
@jwt_required()
def delete_user(user_id):
    claims = get_jwt()
    if claims.get('role') != 'admin':
        return jsonify({'error': 'Admin access required'}), 403

    user = User.query.get_or_404(user_id)
    if user.role == 'admin':
        return jsonify({'error': 'Cannot delete an Admin account'}), 400

    # Clean up or unlink donations associated with this user before deleting
    SurplusDonation.query.filter_by(business_id=user.id).delete()
    SurplusDonation.query.filter_by(ngo_id=user.id).update({'ngo_id': None, 'status': 'available'})

    org_name = user.organization_name
    db.session.delete(user)
    db.session.commit()
    return jsonify({'message': f'User "{org_name}" deleted successfully'})