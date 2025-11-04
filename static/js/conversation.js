// Conversation/Chat JavaScript

let currentUserId = null;
let messageInterval = null;
let requestData = null;

// Load user profile to get current user ID
function loadCurrentUser() {
    fetch('/api/profile')
        .then(res => res.json())
        .then(data => {
            if (data.success && data.user) {
                currentUserId = data.user.id;
                loadRequestDetails();
                loadMessages();
                startAutoRefresh();
            }
        })
        .catch(err => console.error('Error loading user:', err));
}

// Load request details
function loadRequestDetails() {
    const requestId = parseInt(document.body.dataset.requestId);
    
    fetch('/api/request_details/' + requestId)
        .then(res => res.json())
        .then(data => {
            if (data.success && data.request) {
                requestData = data.request;
                displayRequestDetails(data.request);
                displayUserInfo(data.request);
            }
        })
        .catch(err => console.error('Error loading request details:', err));
}

// Display request details in sidebar
function displayRequestDetails(req) {
    const container = document.getElementById('requestDetails');
    
    const urgencyColor = req.urgency === 'High' ? 'danger' : req.urgency === 'Medium' ? 'warning' : 'secondary';
    const statusColor = req.status === 'Open' ? 'warning' : req.status === 'In Progress' ? 'primary' : req.status === 'Resolved' ? 'success' : 'secondary';
    
    container.innerHTML = `
        <h6 class="fw-bold mb-3">${req.title}</h6>
        <p class="text-muted small mb-3">${req.description || 'No description'}</p>
        
        <div class="mb-2">
            <small class="text-muted d-block">Category</small>
            <span class="badge bg-info">${req.category || 'General'}</span>
        </div>
        
        <div class="mb-2">
            <small class="text-muted d-block">Status</small>
            <span class="badge bg-${statusColor}">${req.status}</span>
        </div>
        
        <div class="mb-2">
            <small class="text-muted d-block">Urgency</small>
            <span class="badge bg-${urgencyColor}">${req.urgency || 'Medium'}</span>
        </div>
        
        ${req.device_type ? `
            <div class="mb-2">
                <small class="text-muted d-block">Device</small>
                <span class="badge bg-secondary">${req.device_type}</span>
            </div>
        ` : ''}
        
        ${req.preferred_language ? `
            <div class="mb-2">
                <small class="text-muted d-block">Language</small>
                <span class="badge bg-primary">${req.preferred_language}</span>
            </div>
        ` : ''}
        
        <div class="mt-3">
            <small class="text-muted d-block">Created</small>
            <small>${formatDate(req.created_at)}</small>
        </div>
    `;
}

// Display user information (volunteer or seeker)
function displayUserInfo(req) {
    const container = document.getElementById('volunteerInfo');
    
    // If current user is the seeker, show volunteer info
    // If current user is the volunteer, show seeker info
    let user = null;
    let userType = '';
    
    if (currentUserId === req.seeker_id) {
        // Current user is seeker, show volunteer info
        user = {
            name: req.volunteer_name || 'Not assigned yet',
            email: req.volunteer_email,
            mobile: req.volunteer_mobile,
            rating: req.volunteer_rating
        };
        userType = 'Volunteer';
        container.previousElementSibling.querySelector('h6').innerHTML = '<i class="bi bi-person-check me-2"></i>Volunteer Info';
    } else {
        // Current user is volunteer, show seeker info
        user = {
            name: req.seeker_name,
            email: req.seeker_email,
            mobile: req.seeker_mobile
        };
        userType = 'Help Seeker';
        container.previousElementSibling.querySelector('h6').innerHTML = '<i class="bi bi-person me-2"></i>Help Seeker Info';
    }
    
    if (!user.name || user.name === 'Not assigned yet') {
        container.innerHTML = '<p class="text-muted small">Waiting for volunteer assignment...</p>';
        return;
    }
    
    container.innerHTML = `
        <div class="text-center mb-3">
            <div class="rounded-circle bg-primary text-white d-inline-flex align-items-center justify-content-center" 
                 style="width: 60px; height: 60px; font-size: 24px;">
                ${user.name.charAt(0).toUpperCase()}
            </div>
        </div>
        
        <h6 class="text-center fw-bold mb-3">${user.name}</h6>
        
        ${user.email ? `
            <div class="mb-2">
                <small class="text-muted d-block"><i class="bi bi-envelope me-1"></i>Email</small>
                <small><a href="mailto:${user.email}" class="text-decoration-none">${user.email}</a></small>
            </div>
        ` : ''}
        
        ${user.mobile ? `
            <div class="mb-2">
                <small class="text-muted d-block"><i class="bi bi-telephone me-1"></i>Phone</small>
                <small><a href="tel:${user.mobile}" class="text-decoration-none">${user.mobile}</a></small>
            </div>
        ` : ''}
        
        ${user.rating ? `
            <div class="mb-2">
                <small class="text-muted d-block"><i class="bi bi-star me-1"></i>Rating</small>
                <small class="text-warning">${user.rating} <i class="bi bi-star-fill"></i></small>
            </div>
        ` : ''}
        
        <div class="mt-3 d-grid gap-2">
            ${user.mobile ? `
                <a href="tel:${user.mobile}" class="btn btn-sm btn-outline-primary">
                    <i class="bi bi-telephone me-1"></i>Call
                </a>
            ` : ''}
            ${user.email ? `
                <a href="mailto:${user.email}" class="btn btn-sm btn-outline-secondary">
                    <i class="bi bi-envelope me-1"></i>Email
                </a>
            ` : ''}
        </div>
    `;
}

// Load messages for this conversation
function loadMessages() {
    const requestId = parseInt(document.body.dataset.requestId);
    
    fetch(`/api/messages/${requestId}`)
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                displayMessages(data.messages);
            }
        })
        .catch(err => console.error('Error loading messages:', err));
}

// Display messages in the chat
function displayMessages(messages) {
    const container = document.getElementById('messagesContainer');
    
    if (!messages || messages.length === 0) {
        container.innerHTML = `
            <div class="text-center py-5">
                <i class="bi bi-chat-dots text-muted" style="font-size: 3rem;"></i>
                <p class="text-muted mt-3">No messages yet. Start the conversation!</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = messages.map(msg => {
        const isSent = msg.sender_id === currentUserId;
        const time = formatTime(msg.created_at);
        
        return `
            <div class="d-flex ${isSent ? 'justify-content-end' : 'justify-content-start'} mb-3">
                <div class="message-bubble ${isSent ? 'message-sent' : 'message-received'}" style="max-width: 70%;">
                    <div class="fw-bold small mb-1">${msg.sender_name}</div>
                    <div>${escapeHtml(msg.message)}</div>
                    <div class="small text-muted mt-1" style="font-size: 0.75rem;">
                        ${time}
                    </div>
                </div>
            </div>
        `;
    }).join('');
    
    // Scroll to bottom
    scrollToBottom();
}

// Send a new message
function sendMessage() {
    const input = document.getElementById('messageInput');
    const message = input.value.trim();
    
    if (!message) {
        return;
    }
    
    const requestId = parseInt(document.body.dataset.requestId);
    const sendBtn = document.getElementById('sendBtn');
    
    // Disable send button
    sendBtn.disabled = true;
    
    fetch(`/api/messages/${requestId}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ message: message })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            input.value = '';
            loadMessages(); // Reload messages
        } else {
            showAlert('danger', data.message || 'Failed to send message');
        }
    })
    .catch(err => {
        console.error('Error sending message:', err);
        showAlert('danger', 'Failed to send message');
    })
    .finally(() => {
        sendBtn.disabled = false;
        input.focus();
    });
}

// Handle message form submission
function setupMessageForm() {
    const form = document.getElementById('messageForm');
    const input = document.getElementById('messageInput');
    const sendBtn = document.getElementById('sendBtn');
    
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            sendMessage();
        });
    }
    
    if (input) {
        // Allow Ctrl+Enter to send
        input.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' && e.ctrlKey) {
                e.preventDefault();
                sendMessage();
            }
        });
        
        // Enable/disable send button based on input
        input.addEventListener('input', function() {
            sendBtn.disabled = !this.value.trim();
        });
    }
}

// Start auto-refresh for messages
function startAutoRefresh() {
    // Refresh messages every 3 seconds
    messageInterval = setInterval(loadMessages, 3000);
}

// Stop auto-refresh
function stopAutoRefresh() {
    if (messageInterval) {
        clearInterval(messageInterval);
        messageInterval = null;
    }
}

// Scroll to bottom of messages
function scrollToBottom() {
    const container = document.getElementById('messagesContainer');
    if (container) {
        setTimeout(() => {
            container.scrollTop = container.scrollHeight;
        }, 100);
    }
}

// Format timestamp
function formatTime(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// Format date for request details
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Show alert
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

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    setupMessageForm();
    loadCurrentUser();
    
    // Stop refresh when user leaves the page
    window.addEventListener('beforeunload', stopAutoRefresh);
});
