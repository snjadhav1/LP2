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
/**
 * Comprehensive Admin Dashboard JavaScript - Part 2
 * Continuation of CRUD operations
 */

// Edit Event Function
function editEvent(eventId) {
    const event = allEvents.find(e => e.id === eventId);
    if (!event) return;
    
    const modalHTML = `
        <div class="modal fade" id="editEventModal" tabindex="-1">
            <div class="modal-dialog modal-xl">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title"><i class="bi bi-pencil-square"></i> Edit Event</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <form id="editEventForm">
                            <div class="row">
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">Title *</label>
                                    <input type="text" class="form-control" id="editEventTitle" value="${escapeHtml(event.title)}" required>
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">Event Type *</label>
                                    <select class="form-select" id="editEventType" required>
                                        <option value="Workshop" ${event.event_type === 'Workshop' ? 'selected' : ''}>Workshop</option>
                                        <option value="Training" ${event.event_type === 'Training' ? 'selected' : ''}>Training</option>
                                        <option value="Webinar" ${event.event_type === 'Webinar' ? 'selected' : ''}>Webinar</option>
                                        <option value="Community Event" ${event.event_type === 'Community Event' ? 'selected' : ''}>Community Event</option>
                                        <option value="Other" ${event.event_type === 'Other' ? 'selected' : ''}>Other</option>
                                    </select>
                                </div>
                                <div class="col-12 mb-3">
                                    <label class="form-label">Description</label>
                                    <textarea class="form-control" id="editEventDescription" rows="3">${escapeHtml(event.description || '')}</textarea>
                                </div>
                                <div class="col-md-4 mb-3">
                                    <label class="form-label">Event Date *</label>
                                    <input type="date" class="form-control" id="editEventDate" value="${event.event_date}" required>
                                </div>
                                <div class="col-md-4 mb-3">
                                    <label class="form-label">Start Time</label>
                                    <input type="time" class="form-control" id="editEventTime" value="${event.event_time || ''}">
                                </div>
                                <div class="col-md-4 mb-3">
                                    <label class="form-label">Duration (minutes)</label>
                                    <input type="number" class="form-control" id="editEventDuration" value="${event.duration || 60}">
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">Mode *</label>
                                    <select class="form-select" id="editEventMode" required>
                                        <option value="Online" ${event.mode === 'Online' ? 'selected' : ''}>Online</option>
                                        <option value="Offline" ${event.mode === 'Offline' ? 'selected' : ''}>Offline</option>
                                        <option value="Hybrid" ${event.mode === 'Hybrid' ? 'selected' : ''}>Hybrid</option>
                                    </select>
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">Max Participants</label>
                                    <input type="number" class="form-control" id="editEventMaxParticipants" value="${event.max_participants || 50}">
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">Location</label>
                                    <input type="text" class="form-control" id="editEventLocation" value="${escapeHtml(event.location || '')}">
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">Meeting Link</label>
                                    <input type="url" class="form-control" id="editEventMeetingLink" value="${event.meeting_link || ''}">
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">Instructor Name</label>
                                    <input type="text" class="form-control" id="editEventInstructorName" value="${escapeHtml(event.instructor_name || '')}">
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">Instructor Email</label>
                                    <input type="email" class="form-control" id="editEventInstructorEmail" value="${event.instructor_email || ''}">
                                </div>
                                <div class="col-md-4 mb-3">
                                    <label class="form-label">Category</label>
                                    <input type="text" class="form-control" id="editEventCategory" value="${escapeHtml(event.category || '')}">
                                </div>
                                <div class="col-md-4 mb-3">
                                    <label class="form-label">Difficulty Level</label>
                                    <select class="form-select" id="editEventDifficulty">
                                        <option value="Beginner" ${event.difficulty_level === 'Beginner' ? 'selected' : ''}>Beginner</option>
                                        <option value="Intermediate" ${event.difficulty_level === 'Intermediate' ? 'selected' : ''}>Intermediate</option>
                                        <option value="Advanced" ${event.difficulty_level === 'Advanced' ? 'selected' : ''}>Advanced</option>
                                    </select>
                                </div>
                                <div class="col-md-4 mb-3">
                                    <label class="form-label">Language</label>
                                    <input type="text" class="form-control" id="editEventLanguage" value="${escapeHtml(event.language || 'English')}">
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">Status</label>
                                    <select class="form-select" id="editEventStatus">
                                        <option value="Upcoming" ${event.status === 'Upcoming' ? 'selected' : ''}>Upcoming</option>
                                        <option value="Ongoing" ${event.status === 'Ongoing' ? 'selected' : ''}>Ongoing</option>
                                        <option value="Completed" ${event.status === 'Completed' ? 'selected' : ''}>Completed</option>
                                        <option value="Cancelled" ${event.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
                                    </select>
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label">Image URL</label>
                                    <input type="url" class="form-control" id="editEventImageUrl" value="${event.image_url || ''}">
                                </div>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                        <button type="button" class="btn btn-primary" onclick="saveEventEdit(${eventId})">
                            <i class="bi bi-save"></i> Save Changes
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    showModal(modalHTML);
}

async function saveEventEdit(eventId) {
    const eventData = {
        title: document.getElementById('editEventTitle').value,
        description: document.getElementById('editEventDescription').value,
        event_type: document.getElementById('editEventType').value,
        event_date: document.getElementById('editEventDate').value,
        event_time: document.getElementById('editEventTime').value,
        duration: document.getElementById('editEventDuration').value,
        mode: document.getElementById('editEventMode').value,
        max_participants: document.getElementById('editEventMaxParticipants').value,
        location: document.getElementById('editEventLocation').value,
        meeting_link: document.getElementById('editEventMeetingLink').value,
        instructor_name: document.getElementById('editEventInstructorName').value,
        instructor_email: document.getElementById('editEventInstructorEmail').value,
        category: document.getElementById('editEventCategory').value,
        difficulty_level: document.getElementById('editEventDifficulty').value,
        language: document.getElementById('editEventLanguage').value,
        status: document.getElementById('editEventStatus').value,
        image_url: document.getElementById('editEventImageUrl').value
    };
    
    try {
        const response = await fetch(`/api/admin/events/${eventId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(eventData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            closeModal();
            showAlert('success', 'Event updated successfully!');
            loadEvents();
            loadStats();
        } else {
            showAlert('danger', data.message || 'Failed to update event');
        }
    } catch (error) {
        console.error('Update event error:', error);
        showAlert('danger', 'Error updating event');
    }
}

function deleteEvent(eventId, title) {
    if (confirm(`Are you sure you want to delete event "${title}"? This action cannot be undone.`)) {
        performDeleteEvent(eventId);
    }
}

async function performDeleteEvent(eventId) {
    try {
        const response = await fetch(`/api/admin/events/${eventId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert('success', 'Event deleted successfully!');
            loadEvents();
            loadStats();
        } else {
            showAlert('danger', data.message || 'Failed to delete event');
        }
    } catch (error) {
        console.error('Delete event error:', error);
        showAlert('danger', 'Error deleting event');
    }
}

// ============================================
// MESSAGES MANAGEMENT FUNCTIONS
// ============================================

async function loadMessages() {
    try {
        const response = await fetch('/api/admin/messages');
        const data = await response.json();
        
        if (data.success) {
            allMessages = data.messages;
            displayMessages(allMessages);
        }
    } catch (error) {
        console.error('Load messages error:', error);
        document.getElementById('messagesTableBody').innerHTML = 
            '<tr><td colspan="7" class="text-center text-danger">Error loading messages</td></tr>';
    }
}

function displayMessages(messages) {
    const tbody = document.getElementById('messagesTableBody');
    
    if (messages.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">No messages found</td></tr>';
        return;
    }
    
    tbody.innerHTML = messages.map(msg => `
        <tr>
            <td>${msg.id}</td>
            <td>${escapeHtml(msg.request_title || 'N/A')}</td>
            <td>
                ${escapeHtml(msg.sender_name)}<br>
                <small class="text-muted">${escapeHtml(msg.sender_email)}</small>
            </td>
            <td style="max-width: 300px;">
                <div style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                    ${escapeHtml(msg.message.substring(0, 100))}${msg.message.length > 100 ? '...' : ''}
                </div>
            </td>
            <td><span class="badge bg-info">${msg.message_type}</span></td>
            <td>${formatDate(msg.created_at)}</td>
            <td>
                <button class="btn btn-sm btn-info btn-action" onclick="viewMessage(${msg.id})" title="View Full Message">
                    <i class="bi bi-eye"></i>
                </button>
                <button class="btn btn-sm btn-danger btn-action" onclick="deleteMessage(${msg.id})" title="Delete Inappropriate Message">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function viewMessage(messageId) {
    const msg = allMessages.find(m => m.id === messageId);
    if (!msg) return;
    
    const modalHTML = `
        <div class="modal fade" id="viewMessageModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title"><i class="bi bi-chat-dots"></i> Message Details</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="row">
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Request</label>
                                <p class="form-control-plaintext">${escapeHtml(msg.request_title || 'N/A')}</p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Sender</label>
                                <p class="form-control-plaintext">${escapeHtml(msg.sender_name)} (${escapeHtml(msg.sender_email)})</p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Message Type</label>
                                <p class="form-control-plaintext"><span class="badge bg-info">${msg.message_type}</span></p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Sent At</label>
                                <p class="form-control-plaintext">${formatDate(msg.created_at)}</p>
                            </div>
                            <div class="col-12 mb-3">
                                <label class="form-label">Message Content</label>
                                <div class="border rounded p-3 bg-light">
                                    ${escapeHtml(msg.message)}
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-danger" onclick="deleteMessage(${msg.id})">
                            <i class="bi bi-trash"></i> Delete Message
                        </button>
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    showModal(modalHTML);
}

function deleteMessage(messageId) {
    if (confirm('Are you sure you want to delete this message? This action cannot be undone.')) {
        performDeleteMessage(messageId);
    }
}

async function performDeleteMessage(messageId) {
    try {
        const response = await fetch(`/api/admin/messages/${messageId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.success) {
            closeModal();
            showAlert('success', 'Message deleted successfully!');
            loadMessages();
        } else {
            showAlert('danger', data.message || 'Failed to delete message');
        }
    } catch (error) {
        console.error('Delete message error:', error);
        showAlert('danger', 'Error deleting message');
    }
}

// ============================================
// CONTACT MESSAGES MANAGEMENT FUNCTIONS
// ============================================

async function loadContactMessages() {
    try {
        const response = await fetch('/api/admin/contact-messages');
        const data = await response.json();
        
        if (data.success) {
            allContactMessages = data.messages;
            displayContactMessages(allContactMessages);
        }
    } catch (error) {
        console.error('Load contact messages error:', error);
        document.getElementById('contactTableBody').innerHTML = 
            '<tr><td colspan="7" class="text-center text-danger">Error loading contact messages</td></tr>';
    }
}

function displayContactMessages(messages) {
    const tbody = document.getElementById('contactTableBody');
    
    if (messages.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">No contact messages found</td></tr>';
        return;
    }
    
    tbody.innerHTML = messages.map(msg => `
        <tr>
            <td>${msg.id}</td>
            <td>${escapeHtml(msg.name)}</td>
            <td>${escapeHtml(msg.email)}</td>
            <td style="max-width: 300px;">
                <div style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                    ${escapeHtml(msg.message.substring(0, 100))}${msg.message.length > 100 ? '...' : ''}
                </div>
            </td>
            <td><span class="badge ${getContactStatusColor(msg.status)}">${msg.status}</span></td>
            <td>${formatDate(msg.created_at)}</td>
            <td>
                <button class="btn btn-sm btn-info btn-action" onclick="viewContactMessage(${msg.id})" title="View">
                    <i class="bi bi-eye"></i>
                </button>
                <button class="btn btn-sm btn-warning btn-action" onclick="changeContactStatus(${msg.id}, '${msg.status}')" title="Change Status">
                    <i class="bi bi-arrow-repeat"></i>
                </button>
                <button class="btn btn-sm btn-danger btn-action" onclick="deleteContactMessage(${msg.id})" title="Delete">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function viewContactMessage(messageId) {
    const msg = allContactMessages.find(m => m.id === messageId);
    if (!msg) return;
    
    const modalHTML = `
        <div class="modal fade" id="viewContactModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title"><i class="bi bi-envelope"></i> Contact Message</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="row">
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Name</label>
                                <p class="form-control-plaintext">${escapeHtml(msg.name)}</p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Email</label>
                                <p class="form-control-plaintext">
                                    <a href="mailto:${msg.email}">${escapeHtml(msg.email)}</a>
                                </p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Status</label>
                                <p class="form-control-plaintext">
                                    <span class="badge ${getContactStatusColor(msg.status)}">${msg.status}</span>
                                </p>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Received</label>
                                <p class="form-control-plaintext">${formatDate(msg.created_at)}</p>
                            </div>
                            <div class="col-12 mb-3">
                                <label class="form-label">Message</label>
                                <div class="border rounded p-3 bg-light">
                                    ${escapeHtml(msg.message)}
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <a href="mailto:${msg.email}" class="btn btn-primary">
                            <i class="bi bi-reply"></i> Reply via Email
                        </a>
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    showModal(modalHTML);
}

function changeContactStatus(messageId, currentStatus) {
    const modalHTML = `
        <div class="modal fade" id="changeContactStatusModal" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title"><i class="bi bi-arrow-repeat"></i> Change Status</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <label class="form-label">Select New Status</label>
                        <select class="form-select" id="newContactStatus">
                            <option value="Unread" ${currentStatus === 'Unread' ? 'selected' : ''}>Unread</option>
                            <option value="Read" ${currentStatus === 'Read' ? 'selected' : ''}>Read</option>
                            <option value="Replied" ${currentStatus === 'Replied' ? 'selected' : ''}>Replied</option>
                        </select>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                        <button type="button" class="btn btn-primary" onclick="saveContactStatus(${messageId})">
                            <i class="bi bi-save"></i> Update Status
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    showModal(modalHTML);
}

async function saveContactStatus(messageId) {
    const newStatus = document.getElementById('newContactStatus').value;
    
    try {
        const response = await fetch(`/api/admin/contact-messages/${messageId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: newStatus })
        });
        
        const data = await response.json();
        
        if (data.success) {
            closeModal();
            showAlert('success', 'Status updated successfully!');
            loadContactMessages();
        } else {
            showAlert('danger', data.message || 'Failed to update status');
        }
    } catch (error) {
        console.error('Save contact status error:', error);
        showAlert('danger', 'Error updating status');
    }
}

function deleteContactMessage(messageId) {
    if (confirm('Are you sure you want to delete this contact message? This action cannot be undone.')) {
        performDeleteContactMessage(messageId);
    }
}

async function performDeleteContactMessage(messageId) {
    try {
        const response = await fetch(`/api/admin/contact-messages/${messageId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert('success', 'Contact message deleted successfully!');
            loadContactMessages();
        } else {
            showAlert('danger', data.message || 'Failed to delete message');
        }
    } catch (error) {
        console.error('Delete contact message error:', error);
        showAlert('danger', 'Error deleting message');
    }
}

// ============================================
// SEARCH FUNCTIONS
// ============================================

function setupSearch() {
    // User search
    document.getElementById('userSearch')?.addEventListener('input', function(e) {
        const searchTerm = e.target.value.toLowerCase();
        const filtered = allUsers.filter(user => 
            user.name.toLowerCase().includes(searchTerm) ||
            user.email.toLowerCase().includes(searchTerm) ||
            user.role.toLowerCase().includes(searchTerm) ||
            (user.city && user.city.toLowerCase().includes(searchTerm))
        );
        displayUsers(filtered);
    });
    
    // Request search
    document.getElementById('requestSearch')?.addEventListener('input', function(e) {
        const searchTerm = e.target.value.toLowerCase();
        const filtered = allRequests.filter(req => 
            req.title.toLowerCase().includes(searchTerm) ||
            (req.seeker_name && req.seeker_name.toLowerCase().includes(searchTerm)) ||
            (req.volunteer_name && req.volunteer_name.toLowerCase().includes(searchTerm)) ||
            (req.category && req.category.toLowerCase().includes(searchTerm))
        );
        displayRequests(filtered);
    });
    
    // Message search
    document.getElementById('messageSearch')?.addEventListener('input', function(e) {
        const searchTerm = e.target.value.toLowerCase();
        const filtered = allMessages.filter(msg => 
            msg.message.toLowerCase().includes(searchTerm) ||
            (msg.sender_name && msg.sender_name.toLowerCase().includes(searchTerm)) ||
            (msg.request_title && msg.request_title.toLowerCase().includes(searchTerm))
        );
        displayMessages(filtered);
    });
    
    // Contact search
    document.getElementById('contactSearch')?.addEventListener('input', function(e) {
        const searchTerm = e.target.value.toLowerCase();
        const filtered = allContactMessages.filter(msg => 
            msg.name.toLowerCase().includes(searchTerm) ||
            msg.email.toLowerCase().includes(searchTerm) ||
            msg.message.toLowerCase().includes(searchTerm)
        );
        displayContactMessages(filtered);
    });
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return date.toLocaleDateString('en-US', options);
}

function getRoleColor(role) {
    const colors = {
        'Admin': '#dc3545',
        'Volunteer': '#28a745',
        'Help Seeker': '#007bff'
    };
    return colors[role] || '#6c757d';
}

function getStatusColor(status) {
    const colors = {
        'Open': 'bg-warning',
        'Assigned': 'bg-info',
        'In Progress': 'bg-primary',
        'Resolved': 'bg-success',
        'Cancelled': 'bg-secondary'
    };
    return colors[status] || 'bg-secondary';
}

function getUrgencyColor(urgency) {
    const colors = {
        'Low': 'bg-success',
        'Medium': 'bg-warning',
        'High': 'bg-danger'
    };
    return colors[urgency] || 'bg-secondary';
}

function getEventStatusColor(status) {
    const colors = {
        'Upcoming': 'bg-warning',
        'Ongoing': 'bg-primary',
        'Completed': 'bg-success',
        'Cancelled': 'bg-danger'
    };
    return colors[status] || 'bg-secondary';
}

function getModeColor(mode) {
    const colors = {
        'Online': 'bg-info',
        'Offline': 'bg-success',
        'Hybrid': 'bg-warning'
    };
    return colors[mode] || 'bg-secondary';
}

function getContactStatusColor(status) {
    const colors = {
        'Unread': 'bg-danger',
        'Read': 'bg-warning',
        'Replied': 'bg-success'
    };
    return colors[status] || 'bg-secondary';
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showModal(htmlContent) {
    const modalContainer = document.getElementById('modalContainer');
    modalContainer.innerHTML = htmlContent;
    const modalElement = modalContainer.querySelector('.modal');
    const modal = new bootstrap.Modal(modalElement);
    modal.show();
}

function closeModal() {
    const modalElement = document.querySelector('.modal.show');
    if (modalElement) {
        const modal = bootstrap.Modal.getInstance(modalElement);
        if (modal) {
            modal.hide();
        }
    }
    // Clean up backdrop
    const backdrop = document.querySelector('.modal-backdrop');
    if (backdrop) {
        backdrop.remove();
    }
    document.body.classList.remove('modal-open');
    document.body.style.removeProperty('padding-right');
}

function showAlert(type, message) {
    const alertHTML = `
        <div class="alert alert-${type} alert-dismissible fade show position-fixed" 
             style="top: 20px; right: 20px; z-index: 9999; min-width: 300px;" role="alert">
            <i class="bi bi-${type === 'success' ? 'check-circle' : type === 'danger' ? 'exclamation-triangle' : 'info-circle'}"></i>
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;
    
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = alertHTML;
    document.body.appendChild(tempDiv.firstElementChild);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        const alert = document.querySelector('.alert');
        if (alert) {
            alert.remove();
        }
    }, 5000);
}
