// API Base URL
const API_BASE_URL = 'http://localhost:5000/api';

// State Management
let currentUser = null;
let authToken = null;

// DOM Elements
const sections = document.querySelectorAll('.section');
const navLinks = document.querySelectorAll('.nav-links a');
const loginBtn = document.getElementById('loginBtn');
const registerBtn = document.getElementById('registerBtn');
const loginModal = document.getElementById('loginModal');
const registerModal = document.getElementById('registerModal');
const closeButtons = document.querySelectorAll('.close');

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    // Check for saved auth token
    const savedToken = localStorage.getItem('authToken');
    if (savedToken) {
        authToken = savedToken;
        loadUserProfile();
    }
    
    // Load dashboard data
    loadDashboardStats();
    loadRecentIssues();
    loadEvents();
    loadLeaderboard();
    
    // Initialize map
    initMap();
    
    // Set up event listeners
    setupEventListeners();
});

// Event Listeners Setup
function setupEventListeners() {
    // Navigation
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            showSection(targetId);
            
            // Update active state
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        });
    });
    
    // Auth buttons
    loginBtn.addEventListener('click', () => showModal(loginModal));
    registerBtn.addEventListener('click', () => showModal(registerModal));
    
    // Close modals
    closeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            loginModal.classList.remove('active');
            registerModal.classList.remove('active');
        });
    });
    
    // Click outside modal to close
    window.addEventListener('click', (e) => {
        if (e.target === loginModal) loginModal.classList.remove('active');
        if (e.target === registerModal) registerModal.classList.remove('active');
    });
    
    // Login form
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    
    // Register form
    document.getElementById('registerForm').addEventListener('submit', handleRegister);
    
    // Issue form
    document.getElementById('issueForm').addEventListener('submit', handleIssueSubmit);
    
    // Event form
    document.getElementById('newEventForm').addEventListener('submit', handleEventSubmit);
    
    // File upload
    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('photoUpload');
    
    uploadArea.addEventListener('click', () => fileInput.click());
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = 'var(--primary-color)';
        uploadArea.style.backgroundColor = 'var(--surface-color)';
    });
    
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.style.borderColor = 'var(--border-color)';
        uploadArea.style.backgroundColor = 'transparent';
    });
    
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = 'var(--border-color)';
        uploadArea.style.backgroundColor = 'transparent';
        
        const files = e.dataTransfer.files;
        handleFileUpload(files);
    });
    
    fileInput.addEventListener('change', (e) => {
        handleFileUpload(e.target.files);
    });
}

// Navigation Functions
function showSection(sectionId) {
    sections.forEach(section => {
        section.classList.remove('active');
        if (section.id === sectionId) {
            section.classList.add('active');
        }
    });
    
    // Special handling for map section
    if (sectionId === 'map') {
        setTimeout(() => {
            if (window.map) window.map.invalidateSize();
        }, 100);
    }
}

function navigateToMap() {
    showSection('map');
    navLinks.forEach(l => l.classList.remove('active'));
    document.querySelector('a[href="#map"]').classList.add('active');
}

// Modal Functions
function showModal(modal) {
    modal.classList.add('active');
}

// Auth Functions
async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    try {
        const response = await fetch(`${API_BASE_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            authToken = data.token;
            currentUser = data.user;
            
            // Save to localStorage
            localStorage.setItem('authToken', authToken);
            localStorage.setItem('user', JSON.stringify(currentUser));
            
            // Update UI
            updateAuthUI();
            
            // Close modal
            loginModal.classList.remove('active');
            
            // Show success message
            showNotification('Login successful!', 'success');
        } else {
            showNotification(data.message || 'Login failed', 'error');
        }
    } catch (error) {
        showNotification('Network error. Please try again.', 'error');
    }
}

async function handleRegister(e) {
    e.preventDefault();
    
    const username = document.getElementById('registerUsername').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    
    try {
        const response = await fetch(`${API_BASE_URL}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showNotification('Registration successful! Please login.', 'success');
            registerModal.classList.remove('active');
            loginModal.classList.add('active');
        } else {
            showNotification(data.message || 'Registration failed', 'error');
        }
    } catch (error) {
        showNotification('Network error. Please try again.', 'error');
    }
}

async function loadUserProfile() {
    try {
        const response = await fetch(`${API_BASE_URL}/profile`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        if (response.ok) {
            currentUser = await response.json();
            updateAuthUI();
        }
    } catch (error) {
        console.error('Error loading user profile:', error);
    }
}

function updateAuthUI() {
    if (currentUser) {
        document.getElementById('loginBtn').style.display = 'none';
        document.getElementById('registerBtn').style.display = 'none';
        
        const userMenu = document.createElement('div');
        userMenu.className = 'user-menu';
        userMenu.innerHTML = `
            <div class="user-avatar">
                <i class="fas fa-user-circle"></i>
                <span>${currentUser.username}</span>
                <i class="fas fa-caret-down"></i>
            </div>
            <div class="user-dropdown">
                <a href="#"><i class="fas fa-user"></i> Profile</a>
                <a href="#"><i class="fas fa-cog"></i> Settings</a>
                <a href="#" onclick="logout()"><i class="fas fa-sign-out-alt"></i> Logout</a>
            </div>
        `;
        
        document.querySelector('.nav-auth').appendChild(userMenu);
    }
}

function logout() {
    authToken = null;
    currentUser = null;
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    location.reload();
}

// Dashboard Functions
async function loadDashboardStats() {
    try {
        const response = await fetch(`${API_BASE_URL}/stats`);
        if (response.ok) {
            const stats = await response.json();
            
            document.getElementById('totalIssues').textContent = stats.total_issues;
            document.getElementById('resolvedIssues').textContent = stats.resolved_issues;
            document.getElementById('activeVolunteers').textContent = stats.active_volunteers;
            document.getElementById('resolutionRate').textContent = `${stats.resolution_rate}%`;
        }
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

async function loadRecentIssues() {
    try {
        const response = await fetch(`${API_BASE_URL}/issues?limit=5`);
        if (response.ok) {
            const issues = await response.json();
            const issuesList = document.getElementById('issuesList');
            
            issuesList.innerHTML = issues.map(issue => `
                <div class="issue-item">
                    <div class="issue-info">
                        <h4>${issue.title}</h4>
                        <div class="issue-meta">
                            <span class="priority-badge ${issue.priority}">${issue.priority}</span>
                            <span>${issue.category}</span>
                            <span>${new Date(issue.created_at).toLocaleDateString()}</span>
                        </div>
                    </div>
                    <span class="status-badge ${issue.status}">${issue.status}</span>
                </div>
            `).join('');
        }
    } catch (error) {
        console.error('Error loading issues:', error);
    }
}

// Issue Submission
async function handleIssueSubmit(e) {
    e.preventDefault();
    
    if (!authToken) {
        showNotification('Please login to report issues', 'warning');
        showModal(loginModal);
        return;
    }
    
    const issueData = {
        title: document.getElementById('issueTitle').value,
        description: document.getElementById('issueDescription').value,
        category: document.getElementById('issueCategory').value,
        priority: document.querySelector('input[name="priority"]:checked').value,
        latitude: parseFloat(document.getElementById('latitude').value),
        longitude: parseFloat(document.getElementById('longitude').value)
    };
    
    // Validate location
    if (!issueData.latitude || !issueData.longitude) {
        showNotification('Please select a location on the map', 'warning');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/issues`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify(issueData)
        });
        
        if (response.ok) {
            showNotification('Issue reported successfully!', 'success');
            e.target.reset();
            showSection('dashboard');
            loadDashboardStats();
            loadRecentIssues();
            if (window.map) loadIssuesOnMap();
        } else {
            const data = await response.json();
            showNotification(data.message || 'Failed to report issue', 'error');
        }
    } catch (error) {
        showNotification('Network error. Please try again.', 'error');
    }
}

// Location Functions
function getCurrentLocation() {
    if (!navigator.geolocation) {
        showNotification('Geolocation is not supported by your browser', 'error');
        return;
    }
    
    showNotification('Getting your location...', 'info');
    
    navigator.geolocation.getCurrentPosition(
        (position) => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;
            
            document.getElementById('latitude').value = lat;
            document.getElementById('longitude').value = lng;
            
            // Update map preview
            if (window.mapPreview) {
                window.mapPreview.setView([lat, lng], 15);
                L.marker([lat, lng]).addTo(window.mapPreview)
                    .bindPopup('Report Location')
                    .openPopup();
            }
            
            // Reverse geocode for address display
            reverseGeocode(lat, lng);
        },
        (error) => {
            showNotification('Unable to retrieve your location', 'error');
        }
    );
}

async function reverseGeocode(lat, lng) {
    try {
        // Using OpenStreetMap Nominatim API
        const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
        );
        const data = await response.json();
        
        if (data.display_name) {
            document.getElementById('locationSearch').value = data.display_name;
        }
    } catch (error) {
        console.error('Geocoding error:', error);
    }
}

// File Upload Handling
function handleFileUpload(files) {
    const previewContainer = document.getElementById('previewContainer');
    
    Array.from(files).forEach(file => {
        if (!file.type.startsWith('image/')) {
            showNotification('Please upload only image files', 'warning');
            return;
        }
        
        if (file.size > 5 * 1024 * 1024) { // 5MB limit
            showNotification('Image size should be less than 5MB', 'warning');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = function(e) {
            const img = document.createElement('img');
            img.src = e.target.result;
            img.className = 'preview-image';
            previewContainer.appendChild(img);
        };
        reader.readAsDataURL(file);
    });
}

// Event Functions
async function loadEvents() {
    try {
        const response = await fetch(`${API_BASE_URL}/events`);
        if (response.ok) {
            const events = await response.json();
            const eventsList = document.getElementById('eventsList');
            
            eventsList.innerHTML = events.map(event => `
                <div class="event-card">
                    <h3>${event.title}</h3>
                    <div class="event-date">
                        <i class="fas fa-calendar"></i>
                        ${new Date(event.date).toLocaleDateString()} at ${new Date(event.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </div>
                    <div class="event-location">
                        <i class="fas fa-map-marker-alt"></i>
                        ${event.location}
                    </div>
                    <p>${event.description}</p>
                    <div class="event-volunteers">
                        <span>${event.current_volunteers} / ${event.max_volunteers} volunteers</span>
                        <button class="btn-primary btn-small" onclick="registerForEvent(${event.id})">
                            <i class="fas fa-user-plus"></i> Join
                        </button>
                    </div>
                </div>
            `).join('');
        }
    } catch (error) {
        console.error('Error loading events:', error);
    }
}

function showEventForm() {
    document.getElementById('eventForm').style.display = 'block';
}

function hideEventForm() {
    document.getElementById('eventForm').style.display = 'none';
}

async function handleEventSubmit(e) {
    e.preventDefault();
    
    if (!authToken) {
        showNotification('Please login to create events', 'warning');
        return;
    }
    
    const eventData = {
        title: document.getElementById('eventTitle').value,
        description: document.getElementById('eventDescription').value,
        location: document.getElementById('eventLocation').value,
        date: document.getElementById('eventDate').value,
        max_volunteers: 20
    };
    
    try {
        const response = await fetch(`${API_BASE_URL}/events`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify(eventData)
        });
        
        if (response.ok) {
            showNotification('Event created successfully!', 'success');
            e.target.reset();
            hideEventForm();
            loadEvents();
        } else {
            const data = await response.json();
            showNotification(data.message || 'Failed to create event', 'error');
        }
    } catch (error) {
        showNotification('Network error. Please try again.', 'error');
    }
}

async function registerForEvent(eventId) {
    if (!authToken) {
        showNotification('Please login to join events', 'warning');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/events/${eventId}/register`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        if (response.ok) {
            showNotification('Successfully registered for the event!', 'success');
            loadEvents();
        } else {
            const data = await response.json();
            showNotification(data.message || 'Failed to register', 'error');
        }
    } catch (error) {
        showNotification('Network error. Please try again.', 'error');
    }
}

// Leaderboard Functions
async function loadLeaderboard() {
    try {
        const response = await fetch(`${API_BASE_URL}/leaderboard`);
        if (response.ok) {
            const leaderboard = await response.json();
            updateLeaderboardDisplay(leaderboard);
        }
    } catch (error) {
        console.error('Error loading leaderboard:', error);
    }
}

function updateLeaderboardDisplay(users) {
    const leaderboardContent = document.getElementById('leaderboardContent');
    
    leaderboardContent.innerHTML = users.map((user, index) => `
        <div class="leaderboard-item">
            <span>#${index + 1}</span>
            <span>${user.username}</span>
            <span>${user.points}</span>
            <span>${user.issues_resolved}</span>
        </div>
    `).join('');
}

function showLeaderboard(timeframe) {
    // Update active tab
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    // Load data for selected timeframe
    loadLeaderboardData(timeframe);
}

async function loadLeaderboardData(timeframe) {
    try {
        const response = await fetch(`${API_BASE_URL}/leaderboard/${timeframe}`);
        if (response.ok) {
            const data = await response.json();
            updateLeaderboardDisplay(data);
        }
    } catch (error) {
        console.error('Error loading leaderboard data:', error);
    }
}

// Notification System
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => {
        notification.remove();
    });
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${getNotificationIcon(type)}"></i>
        <span>${message}</span>
        <button onclick="this.parentElement.remove()">&times;</button>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${getNotificationColor(type)};
        color: white;
        padding: 15px 20px;
        border-radius: var(--border-radius);
        display: flex;
        align-items: center;
        gap: 10px;
        box-shadow: var(--box-shadow);
        z-index: 1000;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

function getNotificationIcon(type) {
    const icons = {
        success: 'check-circle',
        error: 'exclamation-circle',
        warning: 'exclamation-triangle',
        info: 'info-circle'
    };
    return icons[type] || 'info-circle';
}

function getNotificationColor(type) {
    const colors = {
        success: 'var(--success-color)',
        error: 'var(--danger-color)',
        warning: 'var(--warning-color)',
        info: 'var(--secondary-color)'
    };
    return colors[type] || 'var(--secondary-color)';
}

// Add CSS for notification animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);