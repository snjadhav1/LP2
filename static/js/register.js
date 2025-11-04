// Register Form Handler

document.getElementById('registerForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const formData = {
        name: document.getElementById('name').value.trim(),
        email: document.getElementById('email').value.trim(),
        mobile: document.getElementById('mobile').value.trim(),
        role: document.getElementById('role').value,
        language: document.getElementById('language').value,
        password: document.getElementById('password').value
    };
    
    // Validation
    let valid = true;
    
    // Name validation
    if (!formData.name) {
        document.getElementById('name').classList.add('is-invalid');
        valid = false;
    } else {
        document.getElementById('name').classList.remove('is-invalid');
    }
    
    // Email validation
    if (!formData.email || !validateEmail(formData.email)) {
        document.getElementById('email').classList.add('is-invalid');
        valid = false;
    } else {
        document.getElementById('email').classList.remove('is-invalid');
    }
    
    // Mobile validation
    if (!formData.mobile || !validateMobile(formData.mobile)) {
        document.getElementById('mobile').classList.add('is-invalid');
        valid = false;
    } else {
        document.getElementById('mobile').classList.remove('is-invalid');
    }
    
    // Role validation
    if (!formData.role) {
        document.getElementById('role').classList.add('is-invalid');
        valid = false;
    } else {
        document.getElementById('role').classList.remove('is-invalid');
    }
    
    // Language validation
    if (!formData.language) {
        document.getElementById('language').classList.add('is-invalid');
        valid = false;
    } else {
        document.getElementById('language').classList.remove('is-invalid');
    }
    
    // Password validation
    if (!formData.password || formData.password.length < 6) {
        document.getElementById('password').classList.add('is-invalid');
        valid = false;
    } else {
        document.getElementById('password').classList.remove('is-invalid');
    }
    
    // Terms validation
    if (!document.getElementById('terms').checked) {
        showAlert('Please accept the terms and conditions', 'warning');
        valid = false;
    }
    
    if (!valid) {
        showAlert('Please fill in all fields correctly', 'danger');
        return;
    }
    
    // Show loading
    const submitBtn = this.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Registering...';
    
    try {
        const response = await fetch('/api/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert(data.message, 'success');
            setTimeout(() => {
                window.location.href = '/login_page';
            }, 2000);
        } else {
            showAlert(data.message || 'Registration failed', 'danger');
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
        }
    } catch (error) {
        console.error('Error:', error);
        showAlert('An error occurred. Please try again.', 'danger');
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
    }
});

// Toggle password visibility
document.getElementById('togglePassword').addEventListener('click', function() {
    const passwordInput = document.getElementById('password');
    const icon = this.querySelector('i');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        icon.classList.remove('bi-eye');
        icon.classList.add('bi-eye-slash');
    } else {
        passwordInput.type = 'password';
        icon.classList.remove('bi-eye-slash');
        icon.classList.add('bi-eye');
    }
});

// Helper Functions
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validateMobile(mobile) {
    const re = /^[0-9]{10}$/;
    return re.test(mobile);
}

function showAlert(message, type) {
    const alertDiv = document.getElementById('alertMessage');
    alertDiv.innerHTML = `
        <div class="alert alert-${type} alert-dismissible fade show" role="alert">
            <i class="bi bi-${type === 'success' ? 'check-circle' : type === 'warning' ? 'exclamation-triangle' : 'x-circle'} me-2"></i>
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;
    
    // Scroll to alert
    alertDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// Clear validation on input
document.querySelectorAll('.form-control, .form-select').forEach(input => {
    input.addEventListener('input', function() {
        this.classList.remove('is-invalid');
    });
    
    input.addEventListener('change', function() {
        this.classList.remove('is-invalid');
    });
});

// Mobile number - only digits
document.getElementById('mobile').addEventListener('input', function(e) {
    this.value = this.value.replace(/[^0-9]/g, '');
});
