// New Help Request Form JavaScript

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('newRequestForm');
    
    // Check if urgent parameter is set in URL
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('urgent') === 'true') {
        const urgencySelect = document.getElementById('urgency');
        if (urgencySelect) {
            urgencySelect.value = 'High';
        }
    }
    
    if (form) {
        form.addEventListener('submit', handleSubmit);
    }
});

function handleSubmit(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = {
        title: form.title.value.trim(),
        category: form.category.value,
        description: form.description.value.trim(),
        preferred_language: form.preferred_language.value,
        device_type: form.device_type.value,
        help_mode: form.help_mode.value,
        preferred_time: form.preferred_time ? form.preferred_time.value : '',
        urgency: form.urgency.value
    };
    
    // Validation
    if (!formData.title) {
        showAlert('danger', 'Please enter a title for your request');
        return;
    }
    
    if (formData.title.length < 10) {
        showAlert('danger', 'Title should be at least 10 characters');
        return;
    }
    
    if (!formData.description) {
        showAlert('danger', 'Please provide a description');
        return;
    }
    
    if (formData.description.length < 20) {
        showAlert('danger', 'Description should be at least 20 characters');
        return;
    }
    
    if (!formData.category) {
        showAlert('danger', 'Please select a category');
        return;
    }
    
    // Disable submit button
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Creating...';
    
    // Submit request
    fetch('/api/requests', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            showAlert('success', 'Help request created successfully!');
            
            // Show success message with request ID
            const successDiv = document.createElement('div');
            successDiv.className = 'alert alert-success mt-4';
            successDiv.innerHTML = `
                <h5><i class="bi bi-check-circle-fill me-2"></i>Request Created Successfully!</h5>
                <p class="mb-2">Your help request has been submitted. A volunteer will review it soon.</p>
                <hr>
                <div class="d-flex gap-2">
                    <a href="/dashboard" class="btn btn-success">
                        <i class="bi bi-speedometer2 me-2"></i>Go to Dashboard
                    </a>
                    <a href="/browse_volunteers" class="btn btn-outline-primary">
                        <i class="bi bi-people me-2"></i>Browse Volunteers
                    </a>
                    <button class="btn btn-outline-secondary" onclick="window.location.reload()">
                        <i class="bi bi-plus-circle me-2"></i>Create Another
                    </button>
                </div>
            `;
            
            // Replace form with success message
            form.parentElement.innerHTML = '';
            form.parentElement.appendChild(successDiv);
            
            // Scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
            
            // Optionally redirect after 3 seconds
            setTimeout(() => {
                window.location.href = '/dashboard';
            }, 3000);
        } else {
            showAlert('danger', data.message || 'Failed to create request');
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
        }
    })
    .catch(err => {
        console.error('Error creating request:', err);
        showAlert('danger', 'An error occurred. Please try again.');
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
    });
}

function showAlert(type, message) {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show position-fixed top-0 start-50 translate-middle-x mt-3`;
    alertDiv.style.zIndex = '9999';
    alertDiv.style.minWidth = '300px';
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    document.body.appendChild(alertDiv);
    
    setTimeout(() => {
        alertDiv.remove();
    }, 5000);
}

// Character counter for description
const descriptionField = document.getElementById('description');
if (descriptionField) {
    descriptionField.addEventListener('input', function() {
        const length = this.value.length;
        let counter = this.parentElement.querySelector('.char-counter');
        
        if (!counter) {
            counter = document.createElement('small');
            counter.className = 'char-counter text-muted';
            this.parentElement.appendChild(counter);
        }
        
        counter.textContent = `${length} characters`;
        
        if (length < 20) {
            counter.classList.remove('text-success');
            counter.classList.add('text-muted');
        } else {
            counter.classList.remove('text-muted');
            counter.classList.add('text-success');
        }
    });
}
