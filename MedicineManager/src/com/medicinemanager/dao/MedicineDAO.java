package com.medicinemanager.dao;

import com.medicinemanager.model.Medicine;
import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class MedicineDAO {
    
    // Add new medicine
    public boolean addMedicine(Medicine medicine) {
        String sql = "INSERT INTO medicines (user_id, medicine_name, dosage, time, frequency, start_date, end_date, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
        
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            
            stmt.setInt(1, medicine.getUserId());
            stmt.setString(2, medicine.getMedicineName());
            stmt.setString(3, medicine.getDosage());
            stmt.setTime(4, medicine.getTime());
            stmt.setString(5, medicine.getFrequency());
            stmt.setDate(6, medicine.getStartDate());
            stmt.setDate(7, medicine.getEndDate());
            stmt.setString(8, medicine.getNotes());
            
            int rowsAffected = stmt.executeUpdate();
            return rowsAffected > 0;
            
        } catch (SQLException e) {
            System.out.println("❌ Error adding medicine: " + e.getMessage());
            return false;
        }
    }
    
    // Get all medicines for a user
    public List<Medicine> getMedicinesByUser(int userId) {
        List<Medicine> medicines = new ArrayList<>();
        String sql = "SELECT * FROM medicines WHERE user_id = ? AND is_active = TRUE ORDER BY time";
        
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            
            stmt.setInt(1, userId);
            ResultSet rs = stmt.executeQuery();
            
            while (rs.next()) {
                Medicine medicine = new Medicine();
                medicine.setMedicineId(rs.getInt("medicine_id"));
                medicine.setUserId(rs.getInt("user_id"));
                medicine.setMedicineName(rs.getString("medicine_name"));
                medicine.setDosage(rs.getString("dosage"));
                medicine.setTime(rs.getTime("time"));
                medicine.setFrequency(rs.getString("frequency"));
                medicine.setStartDate(rs.getDate("start_date"));
                medicine.setEndDate(rs.getDate("end_date"));
                medicine.setNotes(rs.getString("notes"));
                medicine.setActive(rs.getBoolean("is_active"));
                medicine.setCreatedAt(rs.getString("created_at"));
                
                medicines.add(medicine);
            }
            
        } catch (SQLException e) {
            System.out.println("❌ Error getting medicines: " + e.getMessage());
        }
        return medicines;
    }
    
    // Get medicine by ID
    public Medicine getMedicineById(int medicineId) {
        String sql = "SELECT * FROM medicines WHERE medicine_id = ?";
        
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            
            stmt.setInt(1, medicineId);
            ResultSet rs = stmt.executeQuery();
            
            if (rs.next()) {
                Medicine medicine = new Medicine();
                medicine.setMedicineId(rs.getInt("medicine_id"));
                medicine.setUserId(rs.getInt("user_id"));
                medicine.setMedicineName(rs.getString("medicine_name"));
                medicine.setDosage(rs.getString("dosage"));
                medicine.setTime(rs.getTime("time"));
                medicine.setFrequency(rs.getString("frequency"));
                medicine.setStartDate(rs.getDate("start_date"));
                medicine.setEndDate(rs.getDate("end_date"));
                medicine.setNotes(rs.getString("notes"));
                medicine.setActive(rs.getBoolean("is_active"));
                medicine.setCreatedAt(rs.getString("created_at"));
                
                return medicine;
            }
            
        } catch (SQLException e) {
            System.out.println("❌ Error getting medicine: " + e.getMessage());
        }
        return null;
    }
    
    // Update medicine
    public boolean updateMedicine(Medicine medicine) {
        String sql = "UPDATE medicines SET medicine_name=?, dosage=?, time=?, frequency=?, start_date=?, end_date=?, notes=? WHERE medicine_id=?";
        
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            
            stmt.setString(1, medicine.getMedicineName());
            stmt.setString(2, medicine.getDosage());
            stmt.setTime(3, medicine.getTime());
            stmt.setString(4, medicine.getFrequency());
            stmt.setDate(5, medicine.getStartDate());
            stmt.setDate(6, medicine.getEndDate());
            stmt.setString(7, medicine.getNotes());
            stmt.setInt(8, medicine.getMedicineId());
            
            int rowsAffected = stmt.executeUpdate();
            return rowsAffected > 0;
            
        } catch (SQLException e) {
            System.out.println("❌ Error updating medicine: " + e.getMessage());
            return false;
        }
    }
    
    // Delete medicine (soft delete)
    public boolean deleteMedicine(int medicineId) {
        String sql = "UPDATE medicines SET is_active = FALSE WHERE medicine_id = ?";
        
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            
            stmt.setInt(1, medicineId);
            int rowsAffected = stmt.executeUpdate();
            return rowsAffected > 0;
            
        } catch (SQLException e) {
            System.out.println("❌ Error deleting medicine: " + e.getMessage());
            return false;
        }
    }
    
    // Get today's medicines for a user
    public List<Medicine> getTodaysMedicines(int userId) {
        List<Medicine> medicines = new ArrayList<>();
        String sql = "SELECT * FROM medicines WHERE user_id = ? AND is_active = TRUE AND start_date <= CURDATE() AND end_date >= CURDATE() ORDER BY time";
        
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            
            stmt.setInt(1, userId);
            ResultSet rs = stmt.executeQuery();
            
            while (rs.next()) {
                Medicine medicine = new Medicine();
                medicine.setMedicineId(rs.getInt("medicine_id"));
                medicine.setUserId(rs.getInt("user_id"));
                medicine.setMedicineName(rs.getString("medicine_name"));
                medicine.setDosage(rs.getString("dosage"));
                medicine.setTime(rs.getTime("time"));
                medicine.setFrequency(rs.getString("frequency"));
                medicine.setStartDate(rs.getDate("start_date"));
                medicine.setEndDate(rs.getDate("end_date"));
                medicine.setNotes(rs.getString("notes"));
                
                medicines.add(medicine);
            }
            
        } catch (SQLException e) {
            System.out.println("❌ Error getting today's medicines: " + e.getMessage());
        }
        return medicines;
    }
}