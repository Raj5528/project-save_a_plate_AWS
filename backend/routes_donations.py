from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt, get_jwt_identity, jwt_required
from models import SurplusDonation, User, db

donations_bp = Blueprint('donations', __name__, url_prefix='/api/donations')


@donations_bp.route('', methods=['GET'])
@jwt_required()
def get_donations():
    user_id = int(get_jwt_identity())
    role = get_jwt().get('role')

    if role == 'business':
        items = SurplusDonation.query.filter_by(business_id=user_id).all()
    elif role == 'ngo':
        # NGOs see all available donations + ones they accepted/completed
        items = SurplusDonation.query.filter(
            (SurplusDonation.status == 'available')
            | (SurplusDonation.ngo_id == user_id)
        ).all()
    else:  # admin
        items = SurplusDonation.query.all()

    results = []
    for d in items:
        biz = User.query.get(d.business_id)
        ngo = User.query.get(d.ngo_id) if d.ngo_id else None
        results.append({
            'id': d.id,
            'food_title': d.food_title,
            'quantity_kg': d.quantity_kg,
            'expiry_time': d.expiry_time,
            'pickup_address': d.pickup_address,
            'status': d.status,
            'business_name': biz.organization_name if biz else 'Unknown',
            'ngo_name': ngo.organization_name if ngo else None,
            'created_at': d.created_at.strftime('%Y-%m-%d %H:%M'),
        })
    return jsonify(results)


@donations_bp.route('', methods=['POST'])
@jwt_required()
def create_donation():
    user_id = int(get_jwt_identity())
    if get_jwt().get('role') != 'business':
        return jsonify({'error': 'Only businesses can list surplus food'}), 403

    user = User.query.get(user_id)
    data = request.get_json()

    donation = SurplusDonation(
        business_id=user_id,
        food_title=data['food_title'],
        quantity_kg=float(data['quantity_kg']),
        expiry_time=data['expiry_time'],
        pickup_address=data.get('pickup_address', user.address),
    )
    db.session.add(donation)
    db.session.commit()
    return (
        jsonify({'message': 'Surplus food listed', 'id': donation.id}),
        201,
    )


@donations_bp.route('/<int:donation_id>/accept', methods=['PATCH'])
@jwt_required()
def accept_donation(donation_id):
    user_id = int(get_jwt_identity())
    claims = get_jwt()
    if claims.get('role') != 'ngo':
        return jsonify({'error': 'Only NGOs can accept donations'}), 403

    ngo = User.query.get(user_id)
    if not ngo.is_verified:
        return (
            jsonify(
                {'error': 'Your NGO account is awaiting Admin verification'}
            ),
            403,
        )

    donation = SurplusDonation.query.get_or_404(donation_id)
    if donation.status != 'available':
        return jsonify({'error': 'Donation is no longer available'}), 400

    donation.ngo_id = user_id
    donation.status = 'accepted'
    db.session.commit()
    return jsonify({'message': 'Donation accepted for pickup'})


@donations_bp.route('/<int:donation_id>/complete', methods=['PATCH'])
@jwt_required()
def complete_donation(donation_id):
    donation = SurplusDonation.query.get_or_404(donation_id)
    donation.status = 'completed'
    db.session.commit()
    return jsonify({'message': 'Donation marked as completed'})


@donations_bp.route('/impact', methods=['GET'])
def impact_stats():
    completed = SurplusDonation.query.filter_by(status='completed').all()
    total_kg = round(sum(d.quantity_kg for d in completed), 2)
    meals_saved = int(total_kg * 2.5)  # ~400g per meal
    co2_prevented_kg = round(total_kg * 2.5, 2)
    return jsonify({
        'total_food_rescued_kg': total_kg,
        'estimated_meals_provided': meals_saved,
        'co2_emissions_prevented_kg': co2_prevented_kg,
        'completed_pickups': len(completed),
    })