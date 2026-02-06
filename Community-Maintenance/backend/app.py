from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from flask_bcrypt import Bcrypt
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
import os
from datetime import datetime, timedelta
from models import db, User, Issue, Comment, VolunteerEvent, Reward
from config import Config

app = Flask(__name__)
app.config.from_object(Config)
CORS(app)
db.init_app(app)
bcrypt = Bcrypt(app)
jwt = JWTManager(app)

# Initialize database
with app.app_context():
    db.create_all()

# Authentication endpoints
@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    
    if User.query.filter_by(email=data['email']).first():
        return jsonify({'message': 'User already exists'}), 409
    
    hashed_password = bcrypt.generate_password_hash(data['password']).decode('utf-8')
    
    new_user = User(
        username=data['username'],
        email=data['email'],
        password=hashed_password,
        role='community_member'
    )
    
    db.session.add(new_user)
    db.session.commit()
    
    return jsonify({'message': 'User created successfully'}), 201

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    user = User.query.filter_by(email=data['email']).first()
    
    if user and bcrypt.check_password_hash(user.password, data['password']):
        access_token = create_access_token(
            identity={'id': user.id, 'role': user.role},
            expires_delta=timedelta(hours=24)
        )
        return jsonify({'token': access_token, 'user': user.to_dict()}), 200
    
    return jsonify({'message': 'Invalid credentials'}), 401

# Issue endpoints
@app.route('/api/issues', methods=['POST'])
@jwt_required()
def create_issue():
    current_user = get_jwt_identity()
    data = request.get_json()
    
    new_issue = Issue(
        title=data['title'],
        description=data['description'],
        category=data['category'],
        priority=data['priority'],
        latitude=data['latitude'],
        longitude=data['longitude'],
        status='reported',
        reported_by=current_user['id']
    )
    
    db.session.add(new_issue)
    db.session.commit()
    
    return jsonify({'message': 'Issue created', 'issue': new_issue.to_dict()}), 201

@app.route('/api/issues', methods=['GET'])
def get_issues():
    issues = Issue.query.all()
    return jsonify([issue.to_dict() for issue in issues]), 200

@app.route('/api/issues/<int:issue_id>', methods=['GET'])
def get_issue(issue_id):
    issue = Issue.query.get_or_404(issue_id)
    return jsonify(issue.to_dict()), 200

@app.route('/api/issues/<int:issue_id>/update-status', methods=['PUT'])
@jwt_required()
def update_issue_status(issue_id):
    current_user = get_jwt_identity()
    data = request.get_json()
    
    issue = Issue.query.get_or_404(issue_id)
    issue.status = data['status']
    issue.updated_at = datetime.utcnow()
    
    if 'assigned_to' in data:
        issue.assigned_to = data['assigned_to']
    
    db.session.commit()
    
    # Add comment about status update
    comment = Comment(
        issue_id=issue_id,
        user_id=current_user['id'],
        content=f"Status updated to: {data['status']}"
    )
    db.session.add(comment)
    db.session.commit()
    
    return jsonify({'message': 'Status updated'}), 200

# Comment endpoints
@app.route('/api/issues/<int:issue_id>/comments', methods=['POST'])
@jwt_required()
def add_comment(issue_id):
    current_user = get_jwt_identity()
    data = request.get_json()
    
    comment = Comment(
        issue_id=issue_id,
        user_id=current_user['id'],
        content=data['content']
    )
    
    db.session.add(comment)
    db.session.commit()
    
    return jsonify({'message': 'Comment added', 'comment': comment.to_dict()}), 201

# Volunteer events endpoints
@app.route('/api/events', methods=['POST'])
@jwt_required()
def create_event():
    current_user = get_jwt_identity()
    data = request.get_json()
    
    new_event = VolunteerEvent(
        title=data['title'],
        description=data['description'],
        location=data['location'],
        date=data['date'],
        organizer_id=current_user['id'],
        max_volunteers=data.get('max_volunteers', 20)
    )
    
    db.session.add(new_event)
    db.session.commit()
    
    return jsonify({'message': 'Event created', 'event': new_event.to_dict()}), 201

@app.route('/api/events', methods=['GET'])
def get_events():
    events = VolunteerEvent.query.all()
    return jsonify([event.to_dict() for event in events]), 200

@app.route('/api/events/<int:event_id>/register', methods=['POST'])
@jwt_required()
def register_for_event(event_id):
    current_user = get_jwt_identity()
    
    event = VolunteerEvent.query.get_or_404(event_id)
    
    if current_user['id'] in [v.id for v in event.volunteers]:
        return jsonify({'message': 'Already registered'}), 400
    
    if len(event.volunteers) >= event.max_volunteers:
        return jsonify({'message': 'Event is full'}), 400
    
    user = User.query.get(current_user['id'])
    event.volunteers.append(user)
    db.session.commit()
    
    return jsonify({'message': 'Registered successfully'}), 200

# Rewards endpoints
@app.route('/api/users/<int:user_id>/reward', methods=['POST'])
@jwt_required()
def add_reward_points(user_id):
    current_user = get_jwt_identity()
    
    if current_user['role'] not in ['admin', 'moderator']:
        return jsonify({'message': 'Unauthorized'}), 403
    
    data = request.get_json()
    
    reward = Reward(
        user_id=user_id,
        points=data['points'],
        reason=data['reason'],
        awarded_by=current_user['id']
    )
    
    db.session.add(reward)
    
    user = User.query.get(user_id)
    user.reward_points += data['points']
    
    db.session.commit()
    
    return jsonify({'message': 'Reward points added'}), 201

@app.route('/api/stats', methods=['GET'])
def get_stats():
    total_issues = Issue.query.count()
    resolved_issues = Issue.query.filter_by(status='resolved').count()
    active_volunteers = User.query.filter(User.reward_points > 0).count()
    upcoming_events = VolunteerEvent.query.filter(
        VolunteerEvent.date >= datetime.utcnow()
    ).count()
    
    return jsonify({
        'total_issues': total_issues,
        'resolved_issues': resolved_issues,
        'active_volunteers': active_volunteers,
        'upcoming_events': upcoming_events,
        'resolution_rate': round((resolved_issues / total_issues * 100) if total_issues > 0 else 0, 2)
    }), 200

if __name__ == '__main__':
    app.run(debug=True, port=5000)