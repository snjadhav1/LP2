// Volunteer Dashboard JavaScript

// Load user stats
function loadStats() {
    fetch('/api/user_stats')
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                const stats = data.stats;
                // Update stat cards
                document.querySelector('.card.bg-primary h2').textContent = stats.total_hours || 0;
                document.querySelector('.card.bg-success h2').textContent = stats.people_helped || 0;
                document.querySelector('.card.bg-warning h2').innerHTML = `${stats.rating || 0} <i class="bi bi-star-fill fs-5"></i>`;
                document.querySelector('.card.bg-info h2').textContent = stats.badges || 0;
            }
        })
        .catch(err => console.error('Error loading stats:', err));
}

// Load new help requests
function loadRequests() {
    const container = document.getElementById('newRequests');
    
    fetch('/api/requests')
        .then(res => res.json())
        .then(data => {
            if (data.success && data.requests && data.requests.length > 0) {
                // Filter only open requests
                const openRequests = data.requests.filter(req => req.status === 'Open');
                
                if (openRequests.length === 0) {
                    container.innerHTML = '<p class="text-muted text-center py-3">No new requests available</p>';
                    return;
                }
                
                container.innerHTML = openRequests.map(req => `
                    <div class="card mb-3 border-start border-4 border-success" id="request-${req.id}">
                        <div class="card-body">
                            <div class="d-flex justify-content-between align-items-start">
                                <div class="flex-grow-1">
                                    <h5 class="fw-bold">${req.title}</h5>
                                    <p class="text-muted mb-2">${req.description || 'No description provided'}</p>
                                    <div class="mb-2">
                                        <small class="text-muted">
                                            <i class="bi bi-person-circle me-1"></i>${req.seeker_name || 'Anonymous'}
                                            ${req.seeker_mobile ? `<i class="bi bi-telephone ms-3 me-1"></i>${req.seeker_mobile}` : ''}
                                            ${req.seeker_email ? `<i class="bi bi-envelope ms-3 me-1"></i>${req.seeker_email}` : ''}
                                        </small>
                                    </div>
                                    <div class="d-flex gap-2 flex-wrap">
                                        <span class="badge bg-info">${req.category || 'General'}</span>
                                        <span class="badge bg-${getUrgencyColor(req.urgency)}">${req.urgency || 'Medium'} Priority</span>
                                        <span class="badge bg-primary">${req.preferred_language || 'Any'}</span>
                                        ${req.device_type ? `<span class="badge bg-secondary">${req.device_type}</span>` : ''}
                                    </div>
                                </div>
                                <div class="ms-3">
                                    <button class="btn btn-success mb-2 w-100" onclick="acceptRequest(${req.id})">
                                        <i class="bi bi-check-circle me-1"></i>Accept
                                    </button>
                                    <button class="btn btn-outline-primary w-100" onclick="viewRequestDetails(${req.id})">
                                        <i class="bi bi-eye me-1"></i>Details
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                `).join('');
            } else {
                container.innerHTML = '<p class="text-muted text-center py-3">No new requests available</p>';
            }
        })
        .catch(err => {
            console.error('Error loading requests:', err);
            container.innerHTML = '<p class="text-danger text-center py-3">Error loading requests. Please refresh.</p>';
        });
}

// Load active sessions (requests in progress)
function loadActiveSessions() {
    fetch('/api/requests')
        .then(res => res.json())
        .then(data => {
            if (data.success && data.requests) {
                const activeSessions = data.requests.filter(req => req.status === 'In Progress');
                const container = document.querySelector('.card-header.bg-primary').nextElementSibling;
                
                if (activeSessions.length === 0) {
                    container.innerHTML = '<p class="text-muted text-center py-3">No active sessions</p>';
                    return;
                }
                
                container.innerHTML = activeSessions.map(req => `
                    <div class="card mb-3 border-start border-4 border-primary">
                        <div class="card-body">
                            <div class="d-flex justify-content-between align-items-start">
                                <div class="flex-grow-1">
                                    <h6 class="fw-bold">${req.title}</h6>
                                    <p class="text-muted small mb-2">${req.description}</p>
                                    <small class="text-muted">
                                        <i class="bi bi-person me-1"></i>${req.seeker_name}
                                    </small>
                                </div>
                                <div class="ms-3">
                                    <a href="/conversation/${req.id}" class="btn btn-sm btn-primary mb-2">
                                        <i class="bi bi-chat-dots me-1"></i>Chat
                                    </a>
                                    <button class="btn btn-sm btn-success" onclick="completeRequest(${req.id})">
                                        <i class="bi bi-check-circle me-1"></i>Complete
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                `).join('');
            }
        })
        .catch(err => console.error('Error loading active sessions:', err));
}

// Accept a help request
function acceptRequest(requestId) {
    if (!confirm('Do you want to accept this help request?')) {
        return;
    }
    
    fetch(`/api/accept_request/${requestId}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        }
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            showAlert('success', 'Request accepted! You can now chat with the help seeker.');
            // Remove from new requests and refresh both sections
            document.getElementById(`request-${requestId}`).remove();
            loadActiveSessions();
            loadStats();
            
            // Optionally redirect to chat
            setTimeout(() => {
                window.location.href = `/conversation/${requestId}`;
            }, 1500);
        } else {
            showAlert('danger', data.message || 'Failed to accept request');
        }
    })
    .catch(err => {
        console.error('Error accepting request:', err);
        showAlert('danger', 'An error occurred. Please try again.');
    });
}

// Complete a request
function completeRequest(requestId) {
    if (!confirm('Mark this request as completed?')) {
        return;
    }
    
    fetch(`/api/complete_request/${requestId}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        }
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            showAlert('success', 'Request marked as completed!');
            loadActiveSessions();
            loadStats();
        } else {
            showAlert('danger', data.message || 'Failed to complete request');
        }
    })
    .catch(err => {
        console.error('Error completing request:', err);
        showAlert('danger', 'An error occurred. Please try again.');
    });
}

// View request details
function viewRequestDetails(requestId) {
    // For now, just show an alert. You can create a modal for this.
    alert('Request details will be shown in a modal. Request ID: ' + requestId);
}

// Helper function to get urgency badge color
function getUrgencyColor(urgency) {
    switch(urgency) {
        case 'High': return 'danger';
        case 'Medium': return 'warning';
        case 'Low': return 'secondary';
        default: return 'secondary';
    }
}

// Show alert message
function showAlert(type, message) {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show position-fixed top-0 start-50 translate-middle-x mt-3`;
    alertDiv.style.zIndex = '9999';
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    document.body.appendChild(alertDiv);
    
    setTimeout(() => {
        alertDiv.remove();
    }, 5000);
}

// Initialize dashboard
document.addEventListener('DOMContentLoaded', function() {
    loadStats();
    loadRequests();
    loadActiveSessions();
    
    // Refresh requests every 30 seconds
    setInterval(() => {
        loadRequests();
        loadActiveSessions();
    }, 30000);
});
