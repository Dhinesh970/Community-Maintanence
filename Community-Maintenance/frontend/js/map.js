// Map initialization
let map;
let issueMarkers = [];
let mapPreview;

function initMap() {
    // Main map for browsing issues
    map = L.map('mainMap').setView([40.7128, -74.0060], 12);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
    
    // Map preview for reporting issues
    mapPreview = L.map('mapPreview').setView([40.7128, -74.0060], 13);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(mapPreview);
    
    // Add click handler to map preview
    mapPreview.on('click', function(e) {
        const lat = e.latlng.lat;
        const lng = e.latlng.lng;
        
        document.getElementById('latitude').value = lat;
        document.getElementById('longitude').value = lng;
        
        // Clear existing markers
        mapPreview.eachLayer(function(layer) {
            if (layer instanceof L.Marker) {
                mapPreview.removeLayer(layer);
            }
        });
        
        // Add new marker
        L.marker([lat, lng]).addTo(mapPreview)
            .bindPopup('Report Location')
            .openPopup();
        
        // Reverse geocode
        reverseGeocode(lat, lng);
    });
    
    // Load issues on map
    loadIssuesOnMap();
    
    // Setup map filters
    setupMapFilters();
}

async function loadIssuesOnMap() {
    try {
        const response = await fetch(`${API_BASE_URL}/issues`);
        if (response.ok) {
            const issues = await response.json();
            displayIssuesOnMap(issues);
        }
    } catch (error) {
        console.error('Error loading issues for map:', error);
    }
}

function displayIssuesOnMap(issues) {
    // Clear existing markers
    issueMarkers.forEach(marker => map.removeLayer(marker));
    issueMarkers = [];
    
    // Get current filter values
    const categoryFilter = document.getElementById('categoryFilter').value;
    const statusFilter = document.getElementById('statusFilter').value;
    
    issues.forEach(issue => {
        // Apply filters
        if (categoryFilter !== 'all' && issue.category !== categoryFilter) return;
        if (statusFilter !== 'all' && issue.status !== statusFilter) return;
        
        const markerColor = getMarkerColor(issue.status);
        const icon = L.divIcon({
            html: `<div class="custom-marker" style="background-color: ${markerColor}">
                     <i class="fas fa-${getIssueIcon(issue.category)}"></i>
                   </div>`,
            className: 'custom-marker-icon',
            iconSize: [40, 40]
        });
        
        const marker = L.marker([issue.latitude, issue.longitude], { icon })
            .addTo(map)
            .bindPopup(createIssuePopup(issue));
        
        issueMarkers.push(marker);
    });
}

function getMarkerColor(status) {
    const colors = {
        'reported': '#FF9800',
        'in_progress': '#0288D1',
        'resolved': '#388E3C',
        'closed': '#757575'
    };
    return colors[status] || '#757575';
}

function getIssueIcon(category) {
    const icons = {
        'road_repair': 'road',
        'graffiti': 'spray-can',
        'trash': 'trash',
        'parks': 'tree',
        'lighting': 'lightbulb',
        'drainage': 'water',
        'vandalism': 'exclamation-triangle'
    };
    return icons[category] || 'exclamation-circle';
}

function createIssuePopup(issue) {
    return `
        <div class="issue-popup">
            <h4>${issue.title}</h4>
            <p><strong>Category:</strong> ${issue.category.replace('_', ' ')}</p>
            <p><strong>Priority:</strong> <span class="priority-badge ${issue.priority}">${issue.priority}</span></p>
            <p><strong>Status:</strong> <span class="status-badge ${issue.status}">${issue.status}</span></p>
            <p><strong>Reported:</strong> ${new Date(issue.created_at).toLocaleDateString()}</p>
            <p>${issue.description.substring(0, 100)}...</p>
            <button class="btn-small" onclick="viewIssueDetails(${issue.id})">View Details</button>
        </div>
    `;
}

function viewIssueDetails(issueId) {
    // Store issue ID and navigate to dashboard
    localStorage.setItem('selectedIssue', issueId);
    showSection('dashboard');
    // In a full implementation, this would show issue details
}

function setupMapFilters() {
    document.getElementById('categoryFilter').addEventListener('change', loadIssuesOnMap);
    document.getElementById('statusFilter').addEventListener('change', loadIssuesOnMap);
}

// Location search using OpenStreetMap Nominatim
async function searchLocation(query) {
    try {
        const response = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`
        );
        const data = await response.json();
        
        if (data.length > 0) {
            const lat = parseFloat(data[0].lat);
            const lng = parseFloat(data[0].lon);
            
            map.setView([lat, lng], 15);
            
            document.getElementById('latitude').value = lat;
            document.getElementById('longitude').value = lng;
            
            // Update map preview
            if (mapPreview) {
                mapPreview.setView([lat, lng], 15);
                L.marker([lat, lng]).addTo(mapPreview)
                    .bindPopup('Report Location')
                    .openPopup();
            }
        }
    } catch (error) {
        console.error('Location search error:', error);
    }
}

// Initialize location search
document.getElementById('locationSearch').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        e.preventDefault();
        searchLocation(this.value);
    }
});