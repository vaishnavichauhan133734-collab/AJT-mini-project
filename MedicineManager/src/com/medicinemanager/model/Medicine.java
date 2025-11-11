package com.medicinemanager.model;

import java.sql.Time;
import java.sql.Date;

public class Medicine {
    private int medicineId;
    private int userId;
    private String medicineName;
    private String dosage;
    private Time time;
    private String frequency;
    private Date startDate;
    private Date endDate;
    private String notes;
    private boolean isActive;
    private String createdAt;
    
    // Constructors
    public Medicine() {}
    
    public Medicine(int userId, String medicineName, String dosage, Time time, 
                   String frequency, Date startDate, Date endDate) {
        this.userId = userId;
        this.medicineName = medicineName;
        this.dosage = dosage;
        this.time = time;
        this.frequency = frequency;
        this.startDate = startDate;
        this.endDate = endDate;
        this.isActive = true;
    }
    
    // Getters and Setters
    public int getMedicineId() { return medicineId; }
    public void setMedicineId(int medicineId) { this.medicineId = medicineId; }
    
    public int getUserId() { return userId; }
    public void setUserId(int userId) { this.userId = userId; }
    
    public String getMedicineName() { return medicineName; }
    public void setMedicineName(String medicineName) { this.medicineName = medicineName; }
    
    public String getDosage() { return dosage; }
    public void setDosage(String dosage) { this.dosage = dosage; }
    
    public Time getTime() { return time; }
    public void setTime(Time time) { this.time = time; }
    
    public String getFrequency() { return frequency; }
    public void setFrequency(String frequency) { this.frequency = frequency; }
    
    public Date getStartDate() { return startDate; }
    public void setStartDate(Date startDate) { this.startDate = startDate; }
    
    public Date getEndDate() { return endDate; }
    public void setEndDate(Date endDate) { this.endDate = endDate; }
    
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    
    public boolean isActive() { return isActive; }
    public void setActive(boolean active) { isActive = active; }
    
    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
    
    @Override
    public String toString() {
        return "Medicine{id=" + medicineId + ", name='" + medicineName + "', dosage='" + dosage + "', time=" + time + "}";
    }
}