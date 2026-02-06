# CommunityCare - Community Maintenance Platform

## Project Overview
CommunityCare is a digital platform that empowers community members to report, track, and resolve maintenance problems in their neighborhoods. The platform fosters community collaboration and enables citizens to take an active role in maintaining cleaner, safer, and more attractive neighborhoods.

## Live Demo
- **Frontend**: http://localhost:8080 (or your deployed URL)
- **Backend API**: http://localhost:5000/api
- **API Documentation**: http://localhost:5000/api/docs
- **GitHub Repository**: [Your GitHub Repo Link]

## Features Implemented

### ✅ 1. Core Functionality
- **Issue Reporting**: Users can report maintenance problems with descriptions, photos, and geolocation
- **Real-time Tracking**: Track issue status from reporting to resolution
- **Categorization**: Road repair, graffiti removal, trash pickup, park maintenance, etc.
- **Priority Settings**: Low, Medium, High, Urgent priority levels

### ✅ 2. Community Engagement
- **Volunteer Management**: Create and join community cleanup events
- **Communication Hub**: Interact with authorities and community members
- **Educational Resources**: Maintenance tips and community guidelines
- **Rewards System**: Points and recognition for active contributors

### ✅ 3. Accessibility Features
- **WCAG 2.1 AA Compliance**: Full accessibility support
- **Screen Reader Compatible**: Works with NVDA, JAWS, VoiceOver
- **Keyboard Navigation**: Full keyboard accessibility
- **High Contrast Mode**: Visual accessibility options
- **Voice Commands**: Voice control support

## Technology Stack

### Backend (Python/Flask)
- Flask REST API with JWT authentication
- SQLite/PostgreSQL database
- Geocoding and mapping integration
- Real-time WebSocket support

### Frontend (HTML/CSS/JavaScript)
- Vanilla JavaScript with modern ES6+ features
- Leaflet.js for interactive maps
- Modular CSS architecture
- Progressive Web App capabilities

### DevOps & Deployment
- Docker containerization
- CI/CD pipeline ready
- Cloud deployment scripts
- Monitoring and logging

## Installation Guide

### Prerequisites
- Python 3.8+
- Node.js 14+
- Modern web browser

### Quick Start
```bash
# 1. Clone repository
git clone https://github.com/yourusername/communitycare.git
cd communitycare

# 2. Start backend
cd backend
pip install -r requirements.txt
python app.py

# 3. Start frontend (in new terminal)
cd ../frontend
http-server -p 8080

# 4. Access application
# Frontend: http://localhost:8080
# API Docs: http://localhost:5000/api/docs
