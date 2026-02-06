# CommunityCare - Neighborhood Maintenance Platform

## Project Overview
CommunityCare is a digital platform that empowers community members to report, track, and resolve maintenance problems in their neighborhoods. The platform fosters community collaboration and enables citizens to take an active role in maintaining cleaner, safer, and more attractive neighborhoods.

## Features

### 1. Core Features
- **Issue Reporting**: Report maintenance problems with descriptions, photos, and geolocation
- **Real-time Tracking**: Track issue status from reporting to resolution
- **Categorization**: Categorize issues for efficient resolution
- **Priority Settings**: Set priority levels for urgent attention

### 2. Community Features
- **Volunteer Engagement**: Organize and join community cleanup events
- **Communication Hub**: Interact with authorities and community organizations
- **Educational Resources**: Access tips for community maintenance
- **Rewards System**: Recognize active contributors

### 3. Accessibility Features
- **Voice Commands**: Full voice control support
- **Screen Reader**: Compatible with all major screen readers
- **High Contrast Mode**: Enhanced visibility options
- **Keyboard Navigation**: Full keyboard accessibility

## Technology Stack

### Backend
- **Framework**: Flask (Python)
- **Database**: SQLite (production: PostgreSQL)
- **Authentication**: JWT-based
- **API**: RESTful design

### Frontend
- **Core**: HTML5, CSS3, JavaScript (ES6+)
- **Mapping**: Leaflet.js
- **Icons**: Font Awesome
- **Fonts**: Google Fonts (Poppins, Roboto)

### Accessibility
- **ARIA**: Full ARIA compliance
- **Screen Readers**: NVDA, JAWS, VoiceOver compatible
- **Standards**: WCAG 2.1 AA compliant

## Installation

### Prerequisites
- Python 3.8+
- Node.js (for frontend development)
- Modern web browser

### Backend Setup
```bash
# Clone repository
git clone <repository-url>
cd community-maintenance/backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On Unix/MacOS:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Set environment variables
export FLASK_APP=app.py
export FLASK_ENV=development
export SECRET_KEY=your-secret-key-here

# Initialize database
flask shell
>>> from app import db
>>> db.create_all()
>>> exit()

# Run backend server
python app.py