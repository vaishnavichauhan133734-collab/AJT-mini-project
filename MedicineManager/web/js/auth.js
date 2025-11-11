// Complete authentication and medicine management with localStorage
let users = JSON.parse(localStorage.getItem('medicineManagerUsers') || '[]');
let currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
let medicines = JSON.parse(localStorage.getItem('userMedicines') || '[]');

// Initialize demo data if empty
function initializeDemoData() {
    if (users.length === 0) {
        const demoUser = {
            userId: 1,
            name: 'Demo User',
            email: 'demo@medicine.com',
            password: 'password',
            createdAt: new Date().toISOString()
        };
        users.push(demoUser);
        localStorage.setItem('medicineManagerUsers', JSON.stringify(users));
    }
    
    if (medicines.length === 0) {
        const demoMedicines = [
            {
                medicineId: 1,
                userId: 1,
                medicineName: 'Paracetamol',
                dosage: '500mg',
                time: '08:00',
                frequency: 'Once Daily',
                startDate: '2024-01-01',
                endDate: '2024-12-31',
                notes: 'For headache and fever',
                isActive: true,
                createdAt: new Date().toISOString()
            },
            {
                medicineId: 2,
                userId: 1,
                medicineName: 'Vitamin C',
                dosage: '250mg',
                time: '20:00',
                frequency: 'Once Daily',
                startDate: '2024-01-01',
                endDate: '2024-12-31',
                notes: 'Immune support',
                isActive: true,
                createdAt: new Date().toISOString()
            }
        ];
        localStorage.setItem('userMedicines', JSON.stringify(demoMedicines));
    }
}

// Registration handler
function handleRegister(event) {
    event.preventDefault();
    
    if (!validateForm(event.target)) {
        return false;
    }
    
    const formData = new FormData(event.target);
    const userData = {
        userId: Date.now(),
        name: formData.get('name'),
        email: formData.get('email'),
        password: formData.get('password'),
        createdAt: new Date().toISOString()
    };
    
    // Check if email already exists
    if (users.find(user => user.email === userData.email)) {
        showNotification('Email already registered!', 'error');
        return false;
    }
    
    // Add to users array
    users.push(userData);
    localStorage.setItem('medicineManagerUsers', JSON.stringify(users));
    
    showNotification('Registration successful! Please login.', 'success');
    setTimeout(() => {
        window.location.href = 'login.html';
    }, 1500);
    
    return false;
}

// Login handler
function handleLogin(event) {
    event.preventDefault();
    
    if (!validateForm(event.target)) {
        return false;
    }
    
    const formData = new FormData(event.target);
    const email = formData.get('email');
    const password = formData.get('password');
    
    // Find user
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        // Set current user
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        localStorage.setItem('userName', user.name);
        
        showNotification('Login successful!', 'success');
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1000);
    } else {
        showNotification('Invalid email or password!', 'error');
    }
    
    return false;
}

// Add medicine handler
function handleAddMedicine(event) {
    event.preventDefault();
    
    if (!currentUser) {
        showNotification('Please login first!', 'error');
        window.location.href = 'login.html';
        return false;
    }
    
    if (!validateForm(event.target)) {
        return false;
    }
    
    const formData = new FormData(event.target);
    const medicineData = {
        medicineId: Date.now(),
        userId: currentUser.userId,
        medicineName: formData.get('medicineName'),
        dosage: formData.get('dosage'),
        time: formData.get('time'),
        frequency: formData.get('frequency'),
        startDate: formData.get('startDate'),
        endDate: formData.get('endDate'),
        notes: formData.get('notes'),
        isActive: true,
        createdAt: new Date().toISOString()
    };
    
    // Add to medicines array
    medicines.push(medicineData);
    localStorage.setItem('userMedicines', JSON.stringify(medicines));
    
    showNotification('Medicine added successfully!', 'success');
    setTimeout(() => {
        window.location.href = 'dashboard.html';
    }, 1500);
    
    return false;
}

// Logout handler
function handleLogout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    showNotification('Logged out successfully!', 'success');
    setTimeout(() => {
        window.location.href = 'login.html';
    }, 1000);
}

// Form validation
function validateForm(form) {
    const requiredFields = form.querySelectorAll('[required]');
    let isValid = true;
    
    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            showFieldError(field, 'This field is required');
            isValid = false;
        } else {
            clearFieldError(field);
        }
    });
    
    // Password confirmation check
    const password = form.querySelector('#password');
    const confirmPassword = form.querySelector('#confirmPassword');
    if (password && confirmPassword && password.value !== confirmPassword.value) {
        showFieldError(confirmPassword, 'Passwords do not match');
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
    const existing = document.querySelectorAll('.custom-notification');
    existing.forEach(note => note.remove());
    
    const notification = document.createElement('div');
    const bgClass = type === 'success' ? 'alert-success' : 
                   type === 'error' ? 'alert-danger' : 'alert-info';
    
    notification.className = `custom-notification alert ${bgClass} alert-dismissible fade show position-fixed`;
    notification.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    notification.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentNode) notification.remove();
    }, 5000);
}

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    initializeDemoData();
    
    // Setup form handlers
    const forms = {
        'registerForm': handleRegister,
        'loginForm': handleLogin,
        'addMedicineForm': handleAddMedicine
    };
    
    Object.entries(forms).forEach(([formId, handler]) => {
        const form = document.getElementById(formId);
        if (form) {
            form.addEventListener('submit', handler);
        }
    });
    
    // Setup logout buttons
    const logoutButtons = document.querySelectorAll('#logoutBtn');
    logoutButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            if (confirm('Are you sure you want to logout?')) {
                handleLogout();
            }
        });
    });
    
    // Auto-set dates for medicine form
    const startDate = document.getElementById('startDate');
    const endDate = document.getElementById('endDate');
    if (startDate && endDate) {
        const today = new Date().toISOString().split('T')[0];
        const oneMonthLater = new Date();
        oneMonthLater.setMonth(oneMonthLater.getMonth() + 1);
        const futureDate = oneMonthLater.toISOString().split('T')[0];
        
        startDate.value = today;
        startDate.min = today;
        endDate.value = futureDate;
        endDate.min = today;
    }
    
    // Handle frequency custom field
    const frequencySelect = document.getElementById('frequency');
    if (frequencySelect) {
        frequencySelect.addEventListener('change', function() {
            const customLabel = document.getElementById('customFrequencyLabel');
            const customInput = document.getElementById('customFrequency');
            
            if (this.value === 'Custom') {
                customLabel.style.display = 'block';
                customInput.style.display = 'block';
            } else {
                customLabel.style.display = 'none';
                customInput.style.display = 'none';
            }
        });
    }
});