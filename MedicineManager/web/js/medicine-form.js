// Medicine Form functionality
document.addEventListener('DOMContentLoaded', function() {
    initializeForm();
    setupEventListeners();
    setDefaultDates();
});

function initializeForm() {
    // Check if user is logged in (basic check)
    if (!localStorage.getItem('userName')) {
        alert('Please login first!');
        window.location.href = 'login.html';
        return;
    }
}

function setupEventListeners() {
    // Form submission
    const form = document.getElementById('addMedicineForm');
    form.addEventListener('submit', handleFormSubmit);
    
    // Frequency change
    const frequencySelect = document.getElementById('frequency');
    frequencySelect.addEventListener('change', handleFrequencyChange);
    
    // Date validation
    const startDate = document.getElementById('startDate');
    const endDate = document.getElementById('endDate');
    
    startDate.addEventListener('change', validateDates);
    endDate.addEventListener('change', validateDates);
    
    // Logout button
    document.getElementById('logoutBtn').addEventListener('click', function(e) {
        e.preventDefault();
        if (confirm('Are you sure you want to logout?')) {
            localStorage.removeItem('userName');
            window.location.href = 'LogoutServlet';
        }
    });
}

function setDefaultDates() {
    const today = new Date();
    const oneMonthLater = new Date();
    oneMonthLater.setMonth(today.getMonth() + 1);
    
    // Format dates as YYYY-MM-DD
    const formatDate = (date) => date.toISOString().split('T')[0];
    
    document.getElementById('startDate').value = formatDate(today);
    document.getElementById('startDate').min = formatDate(today);
    document.getElementById('endDate').value = formatDate(oneMonthLater);
    document.getElementById('endDate').min = formatDate(today);
}

function handleFrequencyChange() {
    const frequency = document.getElementById('frequency').value;
    const customLabel = document.getElementById('customFrequencyLabel');
    const customInput = document.getElementById('customFrequency');
    
    if (frequency === 'Custom') {
        customLabel.style.display = 'block';
        customInput.style.display = 'block';
        customInput.required = true;
    } else {
        customLabel.style.display = 'none';
        customInput.style.display = 'none';
        customInput.required = false;
        customInput.value = '';
    }
}

function validateDates() {
    const startDate = document.getElementById('startDate');
    const endDate = document.getElementById('endDate');
    
    if (startDate.value && endDate.value) {
        if (new Date(endDate.value) < new Date(startDate.value)) {
            endDate.setCustomValidity('End date cannot be before start date');
            showFieldError(endDate, 'End date cannot be before start date');
        } else {
            endDate.setCustomValidity('');
            clearFieldError(endDate);
        }
    }
}

function handleFormSubmit(event) {
    event.preventDefault();
    
    if (!validateForm()) {
        return;
    }
    
    // Show loading state
    const submitButton = event.target.querySelector('button[type="submit"]');
    const originalText = submitButton.innerHTML;
    submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
    submitButton.disabled = true;
    
    // Submit form
    const formData = new FormData(event.target);
    
    // If custom frequency is used, override the frequency value
    if (document.getElementById('frequency').value === 'Custom') {
        formData.set('frequency', document.getElementById('customFrequency').value);
    }
    
    fetch(event.target.action, {
        method: 'POST',
        body: formData
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        return response.text();
    })
    .then(html => {
        // The servlet returns HTML with JavaScript alerts
        document.body.innerHTML = html;
    })
    .catch(error => {
        console.error('Error submitting form:', error);
        showNotification('Error saving medicine. Please try again.', 'error');
        submitButton.innerHTML = originalText;
        submitButton.disabled = false;
    });
}

function validateForm() {
    const requiredFields = [
        'medicineName',
        'dosage', 
        'time',
        'startDate',
        'endDate'
    ];
    
    let isValid = true;
    
    // Check required fields
    requiredFields.forEach(fieldName => {
        const field = document.getElementById(fieldName);
        if (!field.value.trim()) {
            showFieldError(field, 'This field is required');
            isValid = false;
        } else {
            clearFieldError(field);
        }
    });
    
    // Validate time
    const timeField = document.getElementById('time');
    if (timeField.value) {
        const [hours, minutes] = timeField.value.split(':');
        if (parseInt(hours) > 23 || parseInt(minutes) > 59) {
            showFieldError(timeField, 'Please enter a valid time');
            isValid = false;
        }
    }
    
    // Validate custom frequency if used
    const frequency = document.getElementById('frequency').value;
    if (frequency === 'Custom') {
        const customFreq = document.getElementById('customFrequency');
        if (!customFreq.value.trim()) {
            showFieldError(customFreq, 'Please specify custom frequency');
            isValid = false;
        }
    }
    
    // Validate date range
    const startDate = new Date(document.getElementById('startDate').value);
    const endDate = new Date(document.getElementById('endDate').value);
    if (endDate < startDate) {
        showFieldError(document.getElementById('endDate'), 'End date cannot be before start date');
        isValid = false;
    }
    
    if (!isValid) {
        showNotification('Please fix the errors in the form', 'error');
    }
    
    return isValid;
}

function showFieldError(field, message) {
    field.classList.add('is-invalid');
    
    let feedback = field.nextElementSibling;
    if (!feedback || !feedback.classList.contains('invalid-feedback')) {
        feedback = document.createElement('div');
        feedback.className = 'invalid-feedback';
        field.parentNode.appendChild(feedback);
    }
    feedback.textContent = message;
}

function clearFieldError(field) {
    field.classList.remove('is-invalid');
    const feedback = field.nextElementSibling;
    if (feedback && feedback.classList.contains('invalid-feedback')) {
        feedback.remove();
    }
}

function showNotification(message, type = 'info') {
    // Remove any existing notifications
    const existingNotifications = document.querySelectorAll('.custom-notification');
    existingNotifications.forEach(notification => notification.remove());
    
    const notification = document.createElement('div');
    notification.className = `custom-notification alert alert-${type === 'error' ? 'danger' : type} alert-dismissible fade show position-fixed`;
    notification.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    notification.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 5000);
}