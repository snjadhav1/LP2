// Contact Form JavaScript

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('contactForm');
    
    if (form) {
        form.addEventListener('submit', handleSubmit);
    }
});

function handleSubmit(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = {
        name: form.name.value.trim(),
        email: form.email.value.trim(),
        message: form.message.value.trim()
    };
    
    // Validation
    if (!formData.name || formData.name.length < 2) {
        showAlert('danger', 'Please enter your name');
        return;
    }
    
    if (!formData.email || !isValidEmail(formData.email)) {
        showAlert('danger', 'Please enter a valid email address');
        return;
    }
    
    if (!formData.message || formData.message.length < 10) {
        showAlert('danger', 'Message should be at least 10 characters long');
        return;
    }
    
    // Disable submit button
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Sending...';
    
    // Submit form
    fetch('/api/contact', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            showAlert('success', 'Thank you! Your message has been sent successfully.');
            form.reset();
            
            // Show success message in form area
            const successDiv = document.createElement('div');
            successDiv.className = 'alert alert-success mt-4';
            successDiv.innerHTML = `
                <h5><i class="bi bi-check-circle-fill me-2"></i>Message Sent!</h5>
                <p class="mb-0">We'll get back to you as soon as possible.</p>
            `;
            form.parentElement.insertBefore(successDiv, form);
            
            setTimeout(() => {
                successDiv.remove();
            }, 5000);
        } else {
            showAlert('danger', data.message || 'Failed to send message');
        }
    })
    .catch(err => {
        console.error('Error:', err);
        showAlert('danger', 'An error occurred. Please try again later.');
    })
    .finally(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
    });
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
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
