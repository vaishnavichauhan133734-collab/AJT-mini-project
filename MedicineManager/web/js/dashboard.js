// Dashboard functionality with localStorage - UPDATED FOR NEW DESIGN
let allMedicines = [];
let currentUser = null;

document.addEventListener('DOMContentLoaded', function() {
    checkLoginStatus();
    updateDateTime();
    loadMedicines();
    setupEventListeners();
    
    // Update time every second
    setInterval(updateDateTime, 1000);
    
    // Check for upcoming reminders every minute
    setInterval(checkUpcomingReminders, 60000);
});

function checkLoginStatus() {
    currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }
    
    const userName = currentUser.name || 'User';
    document.getElementById('userWelcome').textContent = `Welcome, ${userName}!`;
    document.getElementById('welcomeMessage').textContent = `Welcome back, ${userName}!`;
}

function updateDateTime() {
    const now = new Date();
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    };
    document.getElementById('currentDateTime').textContent = 
        now.toLocaleDateString('en-US', options);
}

function setupEventListeners() {
    // Logout button
    document.getElementById('logoutBtn').addEventListener('click', function(e) {
        e.preventDefault();
        if (confirm('Are you sure you want to logout?')) {
            localStorage.removeItem('currentUser');
            window.location.href = 'login.html';
        }
    });
}

function loadMedicines() {
    showLoading(true);
    
    try {
        // Get medicines from localStorage
        const allStoredMedicines = JSON.parse(localStorage.getItem('userMedicines') || '[]');
        
        // Filter medicines for current user
        allMedicines = allStoredMedicines.filter(med => 
            med.userId === currentUser.userId && med.isActive !== false
        );
        
        displayMedicines(allMedicines);
        updateStatistics(allMedicines);
        checkUpcomingReminders();
    } catch (error) {
        console.error('Error loading medicines:', error);
        showNoMedicinesMessage();
    } finally {
        showLoading(false);
    }
}

// UPDATED: Display medicines in the new card layout
function displayMedicines(medicines) {
    const medicinesContainer = document.getElementById('medicinesContainer');
    const medicinesList = document.getElementById('medicinesList');
    const noMedicinesMessage = document.getElementById('noMedicinesMessage');
    const loadingMessage = document.getElementById('loadingMessage');
    
    // Hide loading
    loadingMessage.style.display = 'none';
    
    if (medicines.length === 0) {
        medicinesList.style.display = 'none';
        noMedicinesMessage.style.display = 'block';
        return;
    }
    
    medicinesList.style.display = 'block';
    noMedicinesMessage.style.display = 'none';
    
    // Clear existing medicines
    medicinesContainer.innerHTML = '';
    
    // Sort medicines by time
    medicines.sort((a, b) => a.time.localeCompare(b.time));
    
    // Create medicine cards
    medicines.forEach(medicine => {
        const medicineCard = createMedicineCard(medicine);
        medicinesContainer.appendChild(medicineCard);
    });
}

// NEW: Create individual medicine card
function createMedicineCard(medicine) {
    const card = document.createElement('div');
    card.className = 'medicine-item';
    card.setAttribute('data-medicine-id', medicine.medicineId);
    
    card.innerHTML = `
        <div class="medicine-header">
            <div class="medicine-name">${escapeHtml(medicine.medicineName)}</div>
            <div class="medicine-time">${formatTime(medicine.time)}</div>
        </div>
        <div class="medicine-details">
            <div class="medicine-detail">
                <i class="fas fa-prescription-bottle"></i>
                <span>Dosage: ${escapeHtml(medicine.dosage)}</span>
            </div>
            <div class="medicine-detail">
                <i class="fas fa-redo"></i>
                <span>Frequency: ${escapeHtml(medicine.frequency)}</span>
            </div>
            <div class="medicine-detail">
                <i class="fas fa-calendar-day"></i>
                <span>Start: ${formatDate(medicine.startDate)}</span>
            </div>
            <div class="medicine-detail">
                <i class="fas fa-calendar-check"></i>
                <span>End: ${formatDate(medicine.endDate)}</span>
            </div>
            ${medicine.notes ? `
            <div class="medicine-detail full-width">
                <i class="fas fa-sticky-note"></i>
                <span>Notes: ${escapeHtml(medicine.notes)}</span>
            </div>
            ` : ''}
        </div>
        <div class="medicine-actions mt-3">
            <button class="btn btn-sm btn-medical-outline" onclick="editMedicine(${medicine.medicineId})">
                <i class="fas fa-edit me-1"></i> Edit
            </button>
            <button class="btn btn-sm btn-medical" onclick="markAsTaken(${medicine.medicineId})">
                <i class="fas fa-check me-1"></i> Mark Taken
            </button>
            <button class="btn btn-sm btn-danger" onclick="deleteMedicine(${medicine.medicineId})">
                <i class="fas fa-trash me-1"></i> Delete
            </button>
        </div>
    `;
    
    return card;
}

function updateStatistics(medicines) {
    const total = medicines.length;
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    // Count medicines for different times of day
    const morningMeds = medicines.filter(med => {
        const medTime = parseTime(med.time);
        return medTime >= 0 && medTime < 720; // 12AM - 12PM
    }).length;
    
    const eveningMeds = medicines.filter(med => {
        const medTime = parseTime(med.time);
        return medTime >= 1020 || medTime < 240; // 5PM - 4AM (next day)
    }).length;
    
    // Count active medicines (within date range)
    const today = new Date().toISOString().split('T')[0];
    const activeMeds = medicines.filter(med => 
        med.startDate <= today && med.endDate >= today
    ).length;
    
    document.getElementById('totalMedicines').textContent = total;
    document.getElementById('activeMedicines').textContent = activeMeds;
    document.getElementById('morningMeds').textContent = morningMeds;
    document.getElementById('eveningMeds').textContent = eveningMeds;
}

function checkUpcomingReminders() {
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    const twoHoursLater = currentTime + 120;
    
    const upcoming = allMedicines.filter(medicine => {
        const medTime = parseTime(medicine.time);
        return medTime >= currentTime && medTime <= twoHoursLater;
    });
    
    displayUpcomingReminders(upcoming);
}

function displayUpcomingReminders(reminders) {
    const container = document.getElementById('upcomingReminders');
    
    if (reminders.length === 0) {
        container.innerHTML = `
            <p class="text-muted mb-0" id="noRemindersMessage">
                <i class="fas fa-check-circle text-medical-green me-2"></i>
                No upcoming reminders in the next 2 hours.
            </p>
        `;
        return;
    }
    
    let html = '';
    reminders.forEach(reminder => {
        const timeUntil = calculateTimeUntil(reminder.time);
        html += `
            <div class="alert alert-warning alert-dismissible fade show mb-2 medical-notification">
                <div class="d-flex align-items-center">
                    <i class="fas fa-bell text-warning me-2 fa-lg"></i>
                    <div class="flex-grow-1">
                        <strong>${escapeHtml(reminder.medicineName)}</strong> - ${escapeHtml(reminder.dosage)}
                        <br>
                        <small class="text-muted">
                            <i class="fas fa-clock me-1"></i>
                            In ${timeUntil} • ${formatTime(reminder.time)}
                        </small>
                    </div>
                    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

function searchMedicines() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const filtered = allMedicines.filter(medicine =>
        medicine.medicineName.toLowerCase().includes(searchTerm) ||
        medicine.dosage.toLowerCase().includes(searchTerm) ||
        (medicine.notes && medicine.notes.toLowerCase().includes(searchTerm))
    );
    displayMedicines(filtered);
}

function filterMedicines() {
    const filterValue = document.getElementById('filterTime').value;
    let filtered = allMedicines;
    
    if (filterValue !== 'all') {
        filtered = allMedicines.filter(medicine => {
            const medTime = parseTime(medicine.time);
            switch (filterValue) {
                case 'morning': return medTime >= 0 && medTime < 720;
                case 'afternoon': return medTime >= 720 && medTime < 1020;
                case 'evening': return medTime >= 1020 || medTime < 240;
                default: return true;
            }
        });
    }
    
    displayMedicines(filtered);
}

// NEW: Mark medicine as taken
function markAsTaken(medicineId) {
    showNotification('Medicine marked as taken!', 'success');
    // In a real app, you'd update the database here
}

// NEW: Edit medicine (placeholder)
function editMedicine(medicineId) {
    showNotification('Edit feature coming soon!', 'info');
    // In a real app, you'd open an edit form here
}

function deleteMedicine(medicineId) {
    if (!confirm('Are you sure you want to delete this medicine?')) {
        return;
    }
    
    try {
        // Get all medicines from localStorage
        const allMedicines = JSON.parse(localStorage.getItem('userMedicines') || '[]');
        
        // Mark as inactive (soft delete)
        const updatedMedicines = allMedicines.map(med => 
            med.medicineId === medicineId ? {...med, isActive: false} : med
        );
        
        // Save back to localStorage
        localStorage.setItem('userMedicines', JSON.stringify(updatedMedicines));
        
        showNotification('Medicine deleted successfully!', 'success');
        loadMedicines(); // Reload the list
    } catch (error) {
        console.error('Error deleting medicine:', error);
        showNotification('Error deleting medicine', 'error');
    }
}

// Utility functions
function showLoading(show) {
    const loadingMessage = document.getElementById('loadingMessage');
    const medicinesList = document.getElementById('medicinesList');
    
    if (show) {
        loadingMessage.style.display = 'block';
        medicinesList.style.display = 'none';
    } else {
        loadingMessage.style.display = 'none';
    }
}

function showNoMedicinesMessage() {
    const noMedicinesMessage = document.getElementById('noMedicinesMessage');
    const medicinesList = document.getElementById('medicinesList');
    const loadingMessage = document.getElementById('loadingMessage');
    
    loadingMessage.style.display = 'none';
    medicinesList.style.display = 'none';
    noMedicinesMessage.style.display = 'block';
}

function formatTime(timeString) {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes.padStart(2, '0')} ${ampm}`;
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
}

function parseTime(timeString) {
    const [hours, minutes] = timeString.split(':');
    return parseInt(hours) * 60 + parseInt(minutes);
}

function calculateTimeUntil(timeString) {
    const now = new Date();
    const [hours, minutes] = timeString.split(':');
    const reminderTime = new Date();
    reminderTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    
    if (reminderTime < now) {
        reminderTime.setDate(reminderTime.getDate() + 1);
    }
    
    const diffMs = reminderTime - now;
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 60) {
        return `${diffMins} minute${diffMins !== 1 ? 's' : ''}`;
    } else {
        const hours = Math.floor(diffMins / 60);
        const mins = diffMins % 60;
        return `${hours} hour${hours !== 1 ? 's' : ''}${mins > 0 ? ` ${mins} minute${mins !== 1 ? 's' : ''}` : ''}`;
    }
}

function escapeHtml(unsafe) {
    if (!unsafe) return '';
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existing = document.querySelectorAll('.custom-notification');
    existing.forEach(note => note.remove());
    
    const notification = document.createElement('div');
    const bgClass = type === 'success' ? 'alert-success' : 
                   type === 'error' ? 'alert-danger' : 'alert-info';
    
    notification.className = `custom-notification alert ${bgClass} alert-dismissible fade show position-fixed`;
    notification.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    notification.innerHTML = `
        <div class="d-flex align-items-center">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-triangle' : 'info-circle'} me-2"></i>
            <div class="flex-grow-1">${message}</div>
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentNode) notification.remove();
    }, 5000);
}

// NEW: Auto-refresh when returning to dashboard
window.addEventListener('pageshow', function(event) {
    if (event.persisted || (window.performance && window.performance.navigation.type === 2)) {
        // Page is loaded from cache, refresh medicines
        loadMedicines();
    }
});