// Help Seeker Dashboard JavaScript

// Load user stats
function loadStats() {
    fetch('/api/user_stats')
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                const stats = data.stats;
                // Update active count in quick actions card
                const activeCountEl = document.getElementById('activeCount');
                if (activeCountEl) {
                    activeCountEl.textContent = stats.active_requests || 0;
                }
            }
        })
        .catch(err => console.error('Error loading stats:', err));
}

// Load user's help requests
function loadMyRequests() {
    const container = document.getElementById('requestsList');
    
    fetch('/api/requests')
        .then(res => res.json())
        .then(data => {
            if (data.success && data.requests && data.requests.length > 0) {
                container.innerHTML = data.requests.map(req => {
                    const statusBadge = getStatusBadge(req.status);
                    const actionButtons = getActionButtons(req);
                    
                    return `
                        <div class="card mb-3 border-start border-4 border-${statusBadge.color}">
                            <div class="card-body">
                                <div class="d-flex justify-content-between align-items-start">
                                    <div class="flex-grow-1">
                                        <div class="d-flex justify-content-between align-items-center mb-2">
                                            <h5 class="fw-bold mb-0">${req.title}</h5>
                                            <span class="badge bg-${statusBadge.color}">${statusBadge.text}</span>
                                        </div>
                                        <p class="text-muted mb-2">${req.description || 'No description'}</p>
                                        ${req.volunteer_name ? `
                                            <p class="mb-2">
                                                <i class="bi bi-person-check-fill text-success me-1"></i>
                                                <strong>Volunteer:</strong> ${req.volunteer_name}
                                            </p>
                                        ` : '<p class="text-muted small mb-2"><i class="bi bi-hourglass-split me-1"></i>Waiting for volunteer...</p>'}
                                        <div class="d-flex gap-2 flex-wrap">
                                            <span class="badge bg-info">${req.category || 'General'}</span>
                                            <span class="badge bg-${getUrgencyColor(req.urgency)}">${req.urgency || 'Medium'}</span>
                                            ${req.device_type ? `<span class="badge bg-secondary">${req.device_type}</span>` : ''}
                                            ${req.preferred_language ? `<span class="badge bg-primary">${req.preferred_language}</span>` : ''}
                                        </div>
                                        <small class="text-muted d-block mt-2">
                                            <i class="bi bi-calendar me-1"></i>Created: ${formatDate(req.created_at)}
                                        </small>
                                    </div>
                                    <div class="ms-3">
                                        ${actionButtons}
                                    </div>
                                </div>
                            </div>
                        </div>
                    `;
                }).join('');
            } else {
                container.innerHTML = `
                    <div class="text-center py-5">
                        <i class="bi bi-inbox text-muted" style="font-size: 4rem;"></i>
                        <p class="text-muted mt-3">No help requests yet</p>
                        <a href="/new_request" class="btn btn-primary">
                            <i class="bi bi-plus-circle me-2"></i>Create Your First Request
                        </a>
                    </div>
                `;
            }
        })
        .catch(err => {
            console.error('Error loading requests:', err);
            container.innerHTML = '<p class="text-danger text-center py-3">Error loading requests. Please refresh.</p>';
        });
}

// Get status badge configuration
function getStatusBadge(status) {
    const badges = {
        'Open': { text: 'Open', color: 'warning' },
        'In Progress': { text: 'In Progress', color: 'primary' },
        'Resolved': { text: 'Completed', color: 'success' },
        'Cancelled': { text: 'Cancelled', color: 'secondary' },
        'Assigned': { text: 'Assigned', color: 'info' }
    };
    return badges[status] || { text: 'Unknown', color: 'secondary' };
}

// Get action buttons based on request status
function getActionButtons(req) {
    if (req.status === 'In Progress') {
        return `
            <a href="/conversation/${req.id}" class="btn btn-primary btn-sm mb-2 w-100">
                <i class="bi bi-chat-dots me-1"></i>Chat
            </a>
            <button class="btn btn-success btn-sm w-100" onclick="markComplete(${req.id})">
                <i class="bi bi-check-circle me-1"></i>Complete
            </button>
        `;
    } else if (req.status === 'Open') {
        return `
            <button class="btn btn-outline-primary btn-sm mb-2 w-100" onclick="viewDetails(${req.id})">
                <i class="bi bi-eye me-1"></i>View
            </button>
            <button class="btn btn-outline-danger btn-sm w-100" onclick="cancelRequest(${req.id})">
                <i class="bi bi-x-circle me-1"></i>Cancel
            </button>
        `;
    } else if (req.status === 'Resolved') {
        return `
            <a href="/conversation/${req.id}" class="btn btn-outline-primary btn-sm w-100">
                <i class="bi bi-chat-dots me-1"></i>View Chat
            </a>
        `;
    } else {
        return `
            <button class="btn btn-outline-secondary btn-sm w-100" onclick="viewDetails(${req.id})">
                <i class="bi bi-eye me-1"></i>Details
            </button>
        `;
    }
}

// Mark request as complete
function markComplete(requestId) {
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
            loadMyRequests();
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

// Cancel request
function cancelRequest(requestId) {
    if (!confirm('Are you sure you want to cancel this request?')) {
        return;
    }
    
    fetch(`/api/cancel_request/${requestId}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        }
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            showAlert('success', 'Request cancelled successfully');
            loadMyRequests();
            loadStats();
        } else {
            showAlert('danger', data.message || 'Failed to cancel request');
        }
    })
    .catch(err => {
        console.error('Error cancelling request:', err);
        showAlert('danger', 'An error occurred. Please try again.');
    });
}

// View request details
function viewDetails(requestId) {
    alert('Request details will be shown in a modal. Request ID: ' + requestId);
}

// Urgent help button
function urgentHelp() {
    if (confirm('This will create an urgent help request. Continue?')) {
        window.location.href = '/new_request?urgent=true';
    }
}

// Scroll to section
function scrollToSection(sectionId) {
    const element = document.getElementById(sectionId);
    if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
    }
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

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    
    return date.toLocaleDateString();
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
    loadMyRequests();
    
    // Setup urgent help button
    const urgentBtn = document.getElementById('urgentHelpBtn');
    if (urgentBtn) {
        urgentBtn.addEventListener('click', urgentHelp);
    }
    
    // Refresh requests every 30 seconds
    setInterval(() => {
        loadMyRequests();
        loadStats();
    }, 30000);
});
