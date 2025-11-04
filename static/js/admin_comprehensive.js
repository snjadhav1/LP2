/**
 * Comprehensive Admin Dashboard JavaScript
 * Handles all CRUD operations for Users, Requests, Events, Messages, and Contact Messages
 */

// Global variables
let currentSection = 'overview';
let allUsers = [];
let allRequests = [];
let allEvents = [];
let allMessages = [];
let allContactMessages = [];

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    updateDateTime();
    setInterval(updateDateTime, 1000);
    
    // Load all data
    refreshAllData();
    
    // Setup navigation
    setupNavigation();
    
    // Setup search functionality
    setupSearch();
});

// ============================================
// DATE & TIME FUNCTIONS
// ============================================

function updateDateTime() {
    const now = new Date();
    const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const timeOptions = { hour: '2-digit', minute: '2-digit', second: '2-digit' };
    
    document.getElementById('currentDate').textContent = now.toLocaleDateString('en-US', dateOptions);
    document.getElementById('currentTime').textContent = now.toLocaleTimeString('en-US', timeOptions);
}

// ============================================
// NAVIGATION FUNCTIONS
// ============================================

function setupNavigation() {
    document.querySelectorAll('.nav-link[data-section]').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.getAttribute('data-section');
            switchSection(section);
        });
    });
}

function switchSection(section) {
    currentSection = section;
    
    // Update active nav link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    document.querySelector(`.nav-link[data-section="${section}"]`).classList.add('active');
    
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(sec => {
        sec.style.display = 'none';
    });
    
    // Show selected section
    const sectionMap = {
        'overview': 'overviewSection',
        'users': 'usersSection',
        'requests': 'requestsSection',
        'events': 'eventsSection',
        'messages': 'messagesSection',
        'contact': 'contactSection'
    };
    
    document.getElementById(sectionMap[section]).style.display = 'block';
    
    // Load section data
    switch(section) {
        case 'overview':
            loadStats();
            break;
        case 'users':
            loadUsers();
            break;
        case 'requests':
            loadRequests();
            break;
        case 'events':
            loadEvents();
            break;
        case 'messages':
            loadMessages();
            break;
        case 'contact':
            loadContactMessages();
            break;
    }
}

// ============================================
// REFRESH ALL DATA
// ============================================

function refreshAllData() {
    showAlert('info', 'Refreshing all data...');
    loadStats();
    loadUsers();
    loadRequests();
    loadEvents();
    loadMessages();
    loadContactMessages();
    setTimeout(() => {
        showAlert('success', 'Data refreshed successfully!');
    }, 1000);
}

// ============================================
// STATISTICS FUNCTIONS
// ============================================

async function loadStats() {
    try {
        const response = await fetch('/api/admin/stats');
        const data = await response.json();
        
        if (data.success) {
            const { events, users, requests } = data.stats;
            
            // Update user stats
            document.getElementById('totalUsers').textContent = users.total_users || 0;
            document.getElementById('helpSeekers').textContent = users.help_seekers || 0;
            document.getElementById('volunteers').textContent = users.volunteers || 0;
            
            // Update event stats
            document.getElementById('totalEvents').textContent = events.total_events || 0;
            document.getElementById('upcomingEvents').textContent = events.upcoming_events || 0;
            
            // Update request stats
            document.getElementById('openRequests').textContent = requests.open_requests || 0;
            document.getElementById('inProgressRequests').textContent = requests.in_progress_requests || 0;
            document.getElementById('resolvedRequests').textContent = requests.resolved_requests || 0;
        }
    } catch (error) {
        console.error('Load stats error:', error);
    }
}

// ============================================
// USERS MANAGEMENT FUNCTIONS
// ============================================

async function loadUsers() {
    try {
        const response = await fetch('/api/admin/users');
        const data = await response.json();
        
        if (data.success) {
            allUsers = data.users;
            displayUsers(allUsers);
        }
    } catch (error) {
        console.error('Load users error:', error);
        document.getElementById('usersTableBody').innerHTML = 
            '<tr><td colspan="9" class="text-center text-danger">Error loading users</td></tr>';
    }
}

function displayUsers(users) {
    const tbody = document.getElementById('usersTableBody');
    
    if (users.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="text-center">No users found</td></tr>';
        return;
    }
    
    tbody.innerHTML = users.map(user => `
        <tr>
            <td>${user.id}</td>
            <td>
                <div class="d-flex align-items-center">
                    <div class="avatar-circle me-2" style="width: 30px; height: 30px; border-radius: 50%; background: ${getRoleColor(user.role)}20; color: ${getRoleColor(user.role)}; display: flex; align-items: center; justify-content: center; font-weight: bold;">
                        ${user.name.charAt(0)}
                    </div>
                    ${escapeHtml(user.name)}
                </div>
            </td>
            <td>${escapeHtml(user.email)}</td>
            <td><span class="badge" style="background-color: ${getRoleColor(user.role)};">${user.role}</span></td>
            <td>${user.mobile || 'N/A'}</td>
            <td>${user.city || 'N/A'}</td>
            <td>
                ${user.rating ? `
                    <span class="badge bg-warning text-dark">
                        <i class="bi bi-star-fill"></i> ${parseFloat(user.rating).toFixed(1)}
                    </span>
                ` : 'N/A'}
            </td>
            <td>${formatDate(user.created_at)}</td>
            <td>
                <button class="btn btn-sm btn-info btn-action" onclick="viewUser(${user.id})" title="View Details">
                    <i class="bi bi-eye"></i>
                </button>
                <button class="btn btn-sm btn-primary btn-action" onclick="editUser(${user.id})" title="Edit">
                    <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-sm btn-danger btn-action" onclick="deleteUser(${user.id}, '${escapeHtml(user.name)}')" title="Delete">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function viewUser(userId) {
    const user = allUsers.find(u => u.id === userId);
    if (!user) return;
    
    const modalHTML = `
        <div class="modal fade" id="viewUserModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title"><i class="bi bi-person-circle"></i> User Details</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="row">
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Name</label>
                                <p class="form-control-plaintext">${escapeHtml(user.name)}</p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Email</label>
                                <p class="form-control-plaintext">${escapeHtml(user.email)}</p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Mobile</label>
                                <p class="form-control-plaintext">${user.mobile || 'N/A'}</p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Role</label>
                                <p class="form-control-plaintext">
                                    <span class="badge" style="background-color: ${getRoleColor(user.role)};">${user.role}</span>
                                </p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">City</label>
                                <p class="form-control-plaintext">${user.city || 'N/A'}</p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Language</label>
                                <p class="form-control-plaintext">${user.language || 'N/A'}</p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Rating</label>
                                <p class="form-control-plaintext">${user.rating ? parseFloat(user.rating).toFixed(2) : 'N/A'}</p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Volunteer Hours</label>
                                <p class="form-control-plaintext">${user.volunteer_hours || 0} hours</p>
                            </div>
                            <div class="col-12 mb-3">
                                <label class="form-label">Bio</label>
                                <p class="form-control-plaintext">${user.bio || 'No bio provided'}</p>
                            </div>
                            <div class="col-12 mb-3">
                                <label class="form-label">Skills</label>
                                <p class="form-control-plaintext">${user.skills || 'No skills listed'}</p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Requests Created</label>
                                <p class="form-control-plaintext">${user.requests_created || 0}</p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Requests Handled</label>
                                <p class="form-control-plaintext">${user.requests_handled || 0}</p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Joined Date</label>
                                <p class="form-control-plaintext">${formatDate(user.created_at)}</p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Last Active</label>
                                <p class="form-control-plaintext">${user.last_active ? formatDate(user.last_active) : 'Never'}</p>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    showModal(modalHTML);
}

function editUser(userId) {
    const user = allUsers.find(u => u.id === userId);
    if (!user) return;
    
    const modalHTML = `
        <div class="modal fade" id="editUserModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title"><i class="bi bi-pencil-square"></i> Edit User</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <form id="editUserForm">
                            <div class="row">
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">Name *</label>
                                    <input type="text" class="form-control" id="editUserName" value="${escapeHtml(user.name)}" required>
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">Email *</label>
                                    <input type="email" class="form-control" id="editUserEmail" value="${escapeHtml(user.email)}" required>
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">Mobile</label>
                                    <input type="text" class="form-control" id="editUserMobile" value="${user.mobile || ''}">
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">Role *</label>
                                    <select class="form-select" id="editUserRole" required>
                                        <option value="Help Seeker" ${user.role === 'Help Seeker' ? 'selected' : ''}>Help Seeker</option>
                                        <option value="Volunteer" ${user.role === 'Volunteer' ? 'selected' : ''}>Volunteer</option>
                                        <option value="Admin" ${user.role === 'Admin' ? 'selected' : ''}>Admin</option>
                                    </select>
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">City</label>
                                    <input type="text" class="form-control" id="editUserCity" value="${user.city || ''}">
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">Language</label>
                                    <input type="text" class="form-control" id="editUserLanguage" value="${user.language || ''}">
                                </div>
                                <div class="col-12 mb-3">
                                    <label class="form-label">Bio</label>
                                    <textarea class="form-control" id="editUserBio" rows="2">${user.bio || ''}</textarea>
                                </div>
                                <div class="col-12 mb-3">
                                    <label class="form-label">Skills (comma separated)</label>
                                    <input type="text" class="form-control" id="editUserSkills" value="${user.skills || ''}">
                                </div>
                                <div class="col-12 mb-3">
                                    <label class="form-label">Devices (comma separated)</label>
                                    <input type="text" class="form-control" id="editUserDevices" value="${user.devices || ''}">
                                </div>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                        <button type="button" class="btn btn-primary" onclick="saveUserEdit(${userId})">
                            <i class="bi bi-save"></i> Save Changes
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    showModal(modalHTML);
}

async function saveUserEdit(userId) {
    const userData = {
        name: document.getElementById('editUserName').value,
        email: document.getElementById('editUserEmail').value,
        mobile: document.getElementById('editUserMobile').value,
        role: document.getElementById('editUserRole').value,
        city: document.getElementById('editUserCity').value,
        language: document.getElementById('editUserLanguage').value,
        bio: document.getElementById('editUserBio').value,
        skills: document.getElementById('editUserSkills').value,
        devices: document.getElementById('editUserDevices').value
    };
    
    try {
        const response = await fetch(`/api/admin/users/${userId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            closeModal();
            showAlert('success', 'User updated successfully!');
            loadUsers();
        } else {
            showAlert('danger', data.message || 'Failed to update user');
        }
    } catch (error) {
        console.error('Save user error:', error);
        showAlert('danger', 'Error updating user');
    }
}

function deleteUser(userId, userName) {
    if (confirm(`Are you sure you want to delete user "${userName}"? This action cannot be undone.`)) {
        performDeleteUser(userId);
    }
}

async function performDeleteUser(userId) {
    try {
        const response = await fetch(`/api/admin/users/${userId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert('success', 'User deleted successfully!');
            loadUsers();
            loadStats();
        } else {
            showAlert('danger', data.message || 'Failed to delete user');
        }
    } catch (error) {
        console.error('Delete user error:', error);
        showAlert('danger', 'Error deleting user');
    }
}

// ============================================
// HELP REQUESTS MANAGEMENT FUNCTIONS
// ============================================

async function loadRequests() {
    try {
        const response = await fetch('/api/admin/requests');
        const data = await response.json();
        
        if (data.success) {
            allRequests = data.requests;
            displayRequests(allRequests);
        }
    } catch (error) {
        console.error('Load requests error:', error);
        document.getElementById('requestsTableBody').innerHTML = 
            '<tr><td colspan="9" class="text-center text-danger">Error loading requests</td></tr>';
    }
}

function displayRequests(requests) {
    const tbody = document.getElementById('requestsTableBody');
    
    if (requests.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="text-center">No help requests found</td></tr>';
        return;
    }
    
    tbody.innerHTML = requests.map(req => `
        <tr>
            <td>${req.id}</td>
            <td>${escapeHtml(req.title)}</td>
            <td>${escapeHtml(req.seeker_name || 'N/A')}</td>
            <td>${escapeHtml(req.volunteer_name || 'Unassigned')}</td>
            <td><span class="badge bg-info">${req.category || 'N/A'}</span></td>
            <td><span class="badge ${getUrgencyColor(req.urgency)}">${req.urgency}</span></td>
            <td><span class="badge ${getStatusColor(req.status)}">${req.status}</span></td>
            <td>${formatDate(req.created_at)}</td>
            <td>
                <button class="btn btn-sm btn-info btn-action" onclick="viewRequest(${req.id})" title="View">
                    <i class="bi bi-eye"></i>
                </button>
                <button class="btn btn-sm btn-warning btn-action" onclick="changeRequestStatus(${req.id}, '${req.status}')" title="Change Status">
                    <i class="bi bi-arrow-repeat"></i>
                </button>
                <button class="btn btn-sm btn-danger btn-action" onclick="deleteRequest(${req.id}, '${escapeHtml(req.title)}')" title="Delete">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function viewRequest(requestId) {
    const req = allRequests.find(r => r.id === requestId);
    if (!req) return;
    
    const modalHTML = `
        <div class="modal fade" id="viewRequestModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title"><i class="bi bi-question-circle"></i> Request Details</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="row">
                            <div class="col-12 mb-3">
                                <label class="form-label">Title</label>
                                <p class="form-control-plaintext fw-bold">${escapeHtml(req.title)}</p>
                            </div>
                            <div class="col-12 mb-3">
                                <label class="form-label">Description</label>
                                <p class="form-control-plaintext">${escapeHtml(req.description || 'No description provided')}</p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Help Seeker</label>
                                <p class="form-control-plaintext">${escapeHtml(req.seeker_name)} (${req.seeker_email})</p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Volunteer</label>
                                <p class="form-control-plaintext">${req.volunteer_name ? `${escapeHtml(req.volunteer_name)} (${req.volunteer_email})` : 'Not assigned yet'}</p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Category</label>
                                <p class="form-control-plaintext">${req.category || 'N/A'}</p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Device Type</label>
                                <p class="form-control-plaintext">${req.device_type || 'N/A'}</p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Help Mode</label>
                                <p class="form-control-plaintext"><span class="badge bg-primary">${req.help_mode}</span></p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Urgency</label>
                                <p class="form-control-plaintext"><span class="badge ${getUrgencyColor(req.urgency)}">${req.urgency}</span></p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Status</label>
                                <p class="form-control-plaintext"><span class="badge ${getStatusColor(req.status)}">${req.status}</span></p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Preferred Time</label>
                                <p class="form-control-plaintext">${req.preferred_time || 'Any time'}</p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Created</label>
                                <p class="form-control-plaintext">${formatDate(req.created_at)}</p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Last Updated</label>
                                <p class="form-control-plaintext">${req.updated_at ? formatDate(req.updated_at) : 'Never'}</p>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    showModal(modalHTML);
}

function changeRequestStatus(requestId, currentStatus) {
    const modalHTML = `
        <div class="modal fade" id="changeStatusModal" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title"><i class="bi bi-arrow-repeat"></i> Change Request Status</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <label class="form-label">Select New Status</label>
                        <select class="form-select" id="newStatus">
                            <option value="Open" ${currentStatus === 'Open' ? 'selected' : ''}>Open</option>
                            <option value="Assigned" ${currentStatus === 'Assigned' ? 'selected' : ''}>Assigned</option>
                            <option value="In Progress" ${currentStatus === 'In Progress' ? 'selected' : ''}>In Progress</option>
                            <option value="Resolved" ${currentStatus === 'Resolved' ? 'selected' : ''}>Resolved</option>
                            <option value="Cancelled" ${currentStatus === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
                        </select>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                        <button type="button" class="btn btn-primary" onclick="saveRequestStatus(${requestId})">
                            <i class="bi bi-save"></i> Update Status
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    showModal(modalHTML);
}

async function saveRequestStatus(requestId) {
    const newStatus = document.getElementById('newStatus').value;
    
    try {
        const response = await fetch(`/api/admin/requests/${requestId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: newStatus })
        });
        
        const data = await response.json();
        
        if (data.success) {
            closeModal();
            showAlert('success', 'Request status updated successfully!');
            loadRequests();
            loadStats();
        } else {
            showAlert('danger', data.message || 'Failed to update status');
        }
    } catch (error) {
        console.error('Save status error:', error);
        showAlert('danger', 'Error updating status');
    }
}

function deleteRequest(requestId, title) {
    if (confirm(`Are you sure you want to delete request "${title}"? This action cannot be undone.`)) {
        performDeleteRequest(requestId);
    }
}

async function performDeleteRequest(requestId) {
    try {
        const response = await fetch(`/api/admin/requests/${requestId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert('success', 'Request deleted successfully!');
            loadRequests();
            loadStats();
        } else {
            showAlert('danger', data.message || 'Failed to delete request');
        }
    } catch (error) {
        console.error('Delete request error:', error);
        showAlert('danger', 'Error deleting request');
    }
}

// ============================================
// EVENTS MANAGEMENT FUNCTIONS
// ============================================

async function loadEvents() {
    try {
        const response = await fetch('/api/admin/events');
        const data = await response.json();
        
        if (data.success) {
            allEvents = data.events;
            displayEvents(allEvents);
        }
    } catch (error) {
        console.error('Load events error:', error);
        document.getElementById('eventsTableBody').innerHTML = 
            '<tr><td colspan="8" class="text-center text-danger">Error loading events</td></tr>';
    }
}

function displayEvents(events) {
    const tbody = document.getElementById('eventsTableBody');
    
    if (events.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center">No events found</td></tr>';
        return;
    }
    
    tbody.innerHTML = events.map(event => `
        <tr>
            <td>${event.id}</td>
            <td>${escapeHtml(event.title)}</td>
            <td><span class="badge bg-secondary">${event.event_type}</span></td>
            <td>
                ${formatDate(event.event_date)}<br>
                <small class="text-muted">${event.event_time || 'No time set'}</small>
            </td>
            <td><span class="badge ${getModeColor(event.mode)}">${event.mode}</span></td>
            <td>${event.actual_registrations || 0} / ${event.max_participants}</td>
            <td><span class="badge ${getEventStatusColor(event.status)}">${event.status}</span></td>
            <td>
                <button class="btn btn-sm btn-info btn-action" onclick="viewEvent(${event.id})" title="View">
                    <i class="bi bi-eye"></i>
                </button>
                <button class="btn btn-sm btn-primary btn-action" onclick="editEvent(${event.id})" title="Edit">
                    <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-sm btn-danger btn-action" onclick="deleteEvent(${event.id}, '${escapeHtml(event.title)}')" title="Delete">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

// Continuing with Event Management Functions...
function openCreateEventModal() {
    const today = new Date().toISOString().split('T')[0];
    
    const modalHTML = `
        <div class="modal fade" id="createEventModal" tabindex="-1">
            <div class="modal-dialog modal-xl">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title"><i class="bi bi-plus-circle"></i> Create New Event</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <form id="createEventForm">
                            <div class="row">
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">Title *</label>
                                    <input type="text" class="form-control" id="eventTitle" required>
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">Event Type *</label>
                                    <select class="form-select" id="eventType" required>
                                        <option value="Workshop">Workshop</option>
                                        <option value="Training">Training</option>
                                        <option value="Webinar">Webinar</option>
                                        <option value="Community Event">Community Event</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                                <div class="col-12 mb-3">
                                    <label class="form-label">Description</label>
                                    <textarea class="form-control" id="eventDescription" rows="3"></textarea>
                                </div>
                                <div class="col-md-4 mb-3">
                                    <label class="form-label">Event Date *</label>
                                    <input type="date" class="form-control" id="eventDate" value="${today}" required>
                                </div>
                                <div class="col-md-4 mb-3">
                                    <label class="form-label">Start Time</label>
                                    <input type="time" class="form-control" id="eventTime">
                                </div>
                                <div class="col-md-4 mb-3">
                                    <label class="form-label">Duration (minutes)</label>
                                    <input type="number" class="form-control" id="eventDuration" value="60">
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">Mode *</label>
                                    <select class="form-select" id="eventMode" required>
                                        <option value="Online">Online</option>
                                        <option value="Offline">Offline</option>
                                        <option value="Hybrid">Hybrid</option>
                                    </select>
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">Max Participants</label>
                                    <input type="number" class="form-control" id="eventMaxParticipants" value="50">
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">Location</label>
                                    <input type="text" class="form-control" id="eventLocation">
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">Meeting Link (for online events)</label>
                                    <input type="url" class="form-control" id="eventMeetingLink">
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">Instructor Name</label>
                                    <input type="text" class="form-control" id="eventInstructorName">
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">Instructor Email</label>
                                    <input type="email" class="form-control" id="eventInstructorEmail">
                                </div>
                                <div class="col-md-4 mb-3">
                                    <label class="form-label">Category</label>
                                    <input type="text" class="form-control" id="eventCategory" placeholder="e.g., Mobile Apps">
                                </div>
                                <div class="col-md-4 mb-3">
                                    <label class="form-label">Difficulty Level</label>
                                    <select class="form-select" id="eventDifficulty">
                                        <option value="Beginner">Beginner</option>
                                        <option value="Intermediate">Intermediate</option>
                                        <option value="Advanced">Advanced</option>
                                    </select>
                                </div>
                                <div class="col-md-4 mb-3">
                                    <label class="form-label">Language</label>
                                    <input type="text" class="form-control" id="eventLanguage" value="English">
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">Status</label>
                                    <select class="form-select" id="eventStatus">
                                        <option value="Upcoming">Upcoming</option>
                                        <option value="Ongoing">Ongoing</option>
                                        <option value="Completed">Completed</option>
                                        <option value="Cancelled">Cancelled</option>
                                    </select>
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">Image URL</label>
                                    <input type="url" class="form-control" id="eventImageUrl">
                                </div>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                        <button type="button" class="btn btn-primary" onclick="saveNewEvent()">
                            <i class="bi bi-save"></i> Create Event
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    showModal(modalHTML);
}

async function saveNewEvent() {
    const eventData = {
        title: document.getElementById('eventTitle').value,
        description: document.getElementById('eventDescription').value,
        event_type: document.getElementById('eventType').value,
        event_date: document.getElementById('eventDate').value,
        event_time: document.getElementById('eventTime').value,
        duration: document.getElementById('eventDuration').value,
        mode: document.getElementById('eventMode').value,
        max_participants: document.getElementById('eventMaxParticipants').value,
        location: document.getElementById('eventLocation').value,
        meeting_link: document.getElementById('eventMeetingLink').value,
        instructor_name: document.getElementById('eventInstructorName').value,
        instructor_email: document.getElementById('eventInstructorEmail').value,
        category: document.getElementById('eventCategory').value,
        difficulty_level: document.getElementById('eventDifficulty').value,
        language: document.getElementById('eventLanguage').value,
        status: document.getElementById('eventStatus').value,
        image_url: document.getElementById('eventImageUrl').value
    };
    
    try {
        const response = await fetch('/api/admin/events', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(eventData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            closeModal();
            showAlert('success', 'Event created successfully!');
            loadEvents();
            loadStats();
        } else {
            showAlert('danger', data.message || 'Failed to create event');
        }
    } catch (error) {
        console.error('Create event error:', error);
        showAlert('danger', 'Error creating event');
    }
}

function viewEvent(eventId) {
    const event = allEvents.find(e => e.id === eventId);
    if (!event) return;
    
    const modalHTML = `
        <div class="modal fade" id="viewEventModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title"><i class="bi bi-calendar-event"></i> Event Details</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="row">
                            ${event.image_url ? `
                                <div class="col-12 mb-3">
                                    <img src="${event.image_url}" class="img-fluid rounded" alt="Event Image" style="max-height: 200px;">
                                </div>
                            ` : ''}
                            <div class="col-12 mb-3">
                                <label class="form-label">Title</label>
                                <p class="form-control-plaintext fw-bold">${escapeHtml(event.title)}</p>
                            </div>
                            <div class="col-12 mb-3">
                                <label class="form-label">Description</label>
                                <p class="form-control-plaintext">${escapeHtml(event.description || 'No description')}</p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Event Type</label>
                                <p class="form-control-plaintext"><span class="badge bg-secondary">${event.event_type}</span></p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Mode</label>
                                <p class="form-control-plaintext"><span class="badge ${getModeColor(event.mode)}">${event.mode}</span></p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Date & Time</label>
                                <p class="form-control-plaintext">${formatDate(event.event_date)} at ${event.event_time || 'TBD'}</p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Duration</label>
                                <p class="form-control-plaintext">${event.duration || 'N/A'} minutes</p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Location</label>
                                <p class="form-control-plaintext">${event.location || 'N/A'}</p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Meeting Link</label>
                                <p class="form-control-plaintext">${event.meeting_link ? `<a href="${event.meeting_link}" target="_blank">Join Meeting</a>` : 'N/A'}</p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Instructor</label>
                                <p class="form-control-plaintext">${event.instructor_name || 'N/A'}</p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Instructor Email</label>
                                <p class="form-control-plaintext">${event.instructor_email || 'N/A'}</p>
                            </div>
                            <div class="col-md-4 mb-3">
                                <label class="form-label">Category</label>
                                <p class="form-control-plaintext">${event.category || 'N/A'}</p>
                            </div>
                            <div class="col-md-4 mb-3">
                                <label class="form-label">Difficulty Level</label>
                                <p class="form-control-plaintext">${event.difficulty_level || 'N/A'}</p>
                            </div>
                            <div class="col-md-4 mb-3">
                                <label class="form-label">Language</label>
                                <p class="form-control-plaintext">${event.language || 'N/A'}</p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Participants</label>
                                <p class="form-control-plaintext">${event.actual_registrations || 0} / ${event.max_participants}</p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Status</label>
                                <p class="form-control-plaintext"><span class="badge ${getEventStatusColor(event.status)}">${event.status}</span></p>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    showModal(modalHTML);
}

// Due to character limit, I'll continue in the next part...
