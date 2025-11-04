// Admin Dashboard JavaScript - Event Management CRUD Operations

let currentEventId = null;
let deleteEventId = null;

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    updateDateTime();
    setInterval(updateDateTime, 1000);
    loadStats();
    loadEvents();
});

// Update current date and time
function updateDateTime() {
    const now = new Date();
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    document.getElementById('currentDateTime').textContent = now.toLocaleDateString('en-US', options);
}

// ============================================
// LOAD STATISTICS
// ============================================
async function loadStats() {
    try {
        const response = await fetch('/api/admin/stats');
        const data = await response.json();
        
        if (data.success && data.stats) {
            const events = data.stats.events;
            document.getElementById('totalEvents').textContent = events.total_events || 0;
            document.getElementById('upcomingEvents').textContent = events.upcoming_events || 0;
            document.getElementById('completedEvents').textContent = events.completed_events || 0;
            document.getElementById('totalRegistrations').textContent = events.total_registrations || 0;
        }
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// ============================================
// READ - LOAD ALL EVENTS
// ============================================
async function loadEvents() {
    try {
        const response = await fetch('/api/admin/events');
        const data = await response.json();
        
        if (data.success) {
            displayEvents(data.events);
        } else {
            showAlert('danger', 'Failed to load events');
        }
    } catch (error) {
        console.error('Error loading events:', error);
        showAlert('danger', 'Error loading events');
    }
}

// Display events in table
function displayEvents(events) {
    const tbody = document.getElementById('eventsTableBody');
    
    if (!events || events.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center text-muted">No events found</td></tr>';
        return;
    }
    
    tbody.innerHTML = events.map(event => `
        <tr>
            <td>${event.id}</td>
            <td>
                <strong>${event.title}</strong><br>
                <small class="text-muted">${event.category || 'General'}</small>
            </td>
            <td><span class="badge bg-info">${event.event_type}</span></td>
            <td>
                <i class="bi bi-calendar me-1"></i>${formatDate(event.event_date)}<br>
                <small class="text-muted">
                    <i class="bi bi-clock me-1"></i>${event.event_time || 'Not set'}
                </small>
            </td>
            <td>
                <span class="badge ${getModeColor(event.mode)}">${event.mode}</span>
            </td>
            <td>
                <i class="bi bi-people me-1"></i>
                ${event.actual_registrations || 0} / ${event.max_participants}
            </td>
            <td>
                <span class="badge badge-status ${getStatusColor(event.status)}">${event.status}</span>
            </td>
            <td>
                <button class="btn btn-sm btn-primary btn-action" onclick="viewEvent(${event.id})" title="View">
                    <i class="bi bi-eye"></i>
                </button>
                <button class="btn btn-sm btn-warning btn-action" onclick="editEvent(${event.id})" title="Edit">
                    <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-sm btn-danger btn-action" onclick="deleteEvent(${event.id}, '${escapeHtml(event.title)}')" title="Delete">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

// ============================================
// CREATE - OPEN CREATE MODAL
// ============================================
function openCreateModal() {
    currentEventId = null;
    document.getElementById('modalTitle').innerHTML = '<i class="bi bi-calendar-plus me-2"></i>Add New Event';
    document.getElementById('eventForm').reset();
    document.getElementById('eventId').value = '';
    
    // Set default date to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('event_date').value = today;
    
    const modal = new bootstrap.Modal(document.getElementById('eventModal'));
    modal.show();
}

// ============================================
// READ - VIEW SINGLE EVENT
// ============================================
async function viewEvent(eventId) {
    try {
        const response = await fetch(`/api/admin/events/${eventId}`);
        const data = await response.json();
        
        if (data.success && data.event) {
            // Populate form with event data for viewing
            populateForm(data.event);
            document.getElementById('modalTitle').innerHTML = '<i class="bi bi-eye me-2"></i>View Event Details';
            
            // Disable all form fields for view mode
            const formElements = document.getElementById('eventForm').elements;
            for (let element of formElements) {
                element.disabled = true;
            }
            
            const modal = new bootstrap.Modal(document.getElementById('eventModal'));
            modal.show();
            
            // Re-enable on modal close
            document.getElementById('eventModal').addEventListener('hidden.bs.modal', function() {
                for (let element of formElements) {
                    element.disabled = false;
                }
            });
        }
    } catch (error) {
        console.error('Error viewing event:', error);
        showAlert('danger', 'Error loading event details');
    }
}

// ============================================
// UPDATE - EDIT EVENT
// ============================================
async function editEvent(eventId) {
    try {
        const response = await fetch(`/api/admin/events/${eventId}`);
        const data = await response.json();
        
        if (data.success && data.event) {
            currentEventId = eventId;
            document.getElementById('modalTitle').innerHTML = '<i class="bi bi-pencil me-2"></i>Edit Event';
            populateForm(data.event);
            
            const modal = new bootstrap.Modal(document.getElementById('eventModal'));
            modal.show();
        }
    } catch (error) {
        console.error('Error loading event:', error);
        showAlert('danger', 'Error loading event for editing');
    }
}

// Populate form with event data
function populateForm(event) {
    document.getElementById('eventId').value = event.id;
    document.getElementById('title').value = event.title || '';
    document.getElementById('description').value = event.description || '';
    document.getElementById('event_type').value = event.event_type || 'Workshop';
    document.getElementById('event_date').value = event.event_date || '';
    document.getElementById('event_time').value = event.event_time || '';
    document.getElementById('duration').value = event.duration || 60;
    document.getElementById('mode').value = event.mode || 'Online';
    document.getElementById('location').value = event.location || '';
    document.getElementById('instructor_name').value = event.instructor_name || '';
    document.getElementById('instructor_email').value = event.instructor_email || '';
    document.getElementById('category').value = event.category || '';
    document.getElementById('difficulty_level').value = event.difficulty_level || 'Beginner';
    document.getElementById('language').value = event.language || 'English';
    document.getElementById('max_participants').value = event.max_participants || 50;
    document.getElementById('status').value = event.status || 'Upcoming';
    document.getElementById('meeting_link').value = event.meeting_link || '';
    document.getElementById('image_url').value = event.image_url || '';
}

// ============================================
// CREATE/UPDATE - SAVE EVENT
// ============================================
async function saveEvent() {
    const form = document.getElementById('eventForm');
    
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    const eventData = {
        title: document.getElementById('title').value,
        description: document.getElementById('description').value,
        event_type: document.getElementById('event_type').value,
        event_date: document.getElementById('event_date').value,
        event_time: document.getElementById('event_time').value || null,
        duration: parseInt(document.getElementById('duration').value) || 60,
        mode: document.getElementById('mode').value,
        location: document.getElementById('location').value,
        instructor_name: document.getElementById('instructor_name').value,
        instructor_email: document.getElementById('instructor_email').value,
        category: document.getElementById('category').value,
        difficulty_level: document.getElementById('difficulty_level').value,
        language: document.getElementById('language').value,
        max_participants: parseInt(document.getElementById('max_participants').value) || 50,
        status: document.getElementById('status').value,
        meeting_link: document.getElementById('meeting_link').value,
        image_url: document.getElementById('image_url').value
    };
    
    try {
        let response;
        if (currentEventId) {
            // UPDATE existing event
            response = await fetch(`/api/admin/events/${currentEventId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(eventData)
            });
        } else {
            // CREATE new event
            response = await fetch('/api/admin/events', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(eventData)
            });
        }
        
        const data = await response.json();
        
        if (data.success) {
            showAlert('success', data.message);
            bootstrap.Modal.getInstance(document.getElementById('eventModal')).hide();
            loadEvents();
            loadStats();
        } else {
            showAlert('danger', data.message);
        }
    } catch (error) {
        console.error('Error saving event:', error);
        showAlert('danger', 'Error saving event');
    }
}

// ============================================
// DELETE - REMOVE EVENT
// ============================================
function deleteEvent(eventId, eventTitle) {
    deleteEventId = eventId;
    document.getElementById('deleteEventTitle').textContent = eventTitle;
    const modal = new bootstrap.Modal(document.getElementById('deleteModal'));
    modal.show();
}

async function confirmDelete() {
    try {
        const response = await fetch(`/api/admin/events/${deleteEventId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert('success', 'Event deleted successfully!');
            bootstrap.Modal.getInstance(document.getElementById('deleteModal')).hide();
            loadEvents();
            loadStats();
        } else {
            showAlert('danger', data.message);
        }
    } catch (error) {
        console.error('Error deleting event:', error);
        showAlert('danger', 'Error deleting event');
    }
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

// Format date
function formatDate(dateString) {
    if (!dateString) return 'Not set';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

// Get status color
function getStatusColor(status) {
    const colors = {
        'Upcoming': 'bg-warning text-dark',
        'Ongoing': 'bg-primary',
        'Completed': 'bg-success',
        'Cancelled': 'bg-danger'
    };
    return colors[status] || 'bg-secondary';
}

// Get mode color
function getModeColor(mode) {
    const colors = {
        'Online': 'bg-info',
        'Offline': 'bg-secondary',
        'Hybrid': 'bg-success'
    };
    return colors[mode] || 'bg-secondary';
}

// Escape HTML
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
