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
