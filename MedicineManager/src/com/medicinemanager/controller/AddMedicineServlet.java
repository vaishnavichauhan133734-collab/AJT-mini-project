package com.medicinemanager.controller;

import com.medicinemanager.dao.MedicineDAO;
import com.medicinemanager.model.Medicine;
import com.medicinemanager.model.User;
import javax.servlet.*;
import javax.servlet.http.*;
import java.io.IOException;
import java.io.PrintWriter;
import java.sql.Date;
import java.sql.Time;
import java.text.ParseException;
import java.text.SimpleDateFormat;

public class AddMedicineServlet extends HttpServlet {
    
    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        response.setContentType("text/html;charset=UTF-8");
        PrintWriter out = response.getWriter();
        
        // Check if user is logged in
        HttpSession session = request.getSession(false);
        if (session == null || session.getAttribute("user") == null) {
            out.println("<script>alert('Please login first!'); window.location.href='login.html';</script>");
            return;
        }
        
        User user = (User) session.getAttribute("user");
        
        try {
            // Get form parameters
            String medicineName = request.getParameter("medicineName");
            String dosage = request.getParameter("dosage");
            String timeStr = request.getParameter("time");
            String frequency = request.getParameter("frequency");
            String startDateStr = request.getParameter("startDate");
            String endDateStr = request.getParameter("endDate");
            String notes = request.getParameter("notes");
            
            // Validate required fields
            if (medicineName == null || medicineName.trim().isEmpty() ||
                dosage == null || dosage.trim().isEmpty() ||
                timeStr == null || timeStr.trim().isEmpty()) {
                
                out.println("<script>alert('Medicine name, dosage, and time are required!'); window.history.back();</script>");
                return;
            }
            
            // Parse time and dates
            SimpleDateFormat timeFormat = new SimpleDateFormat("HH:mm");
            Time time = new Time(timeFormat.parse(timeStr).getTime());
            
            Date startDate = Date.valueOf(startDateStr);
            Date endDate = Date.valueOf(endDateStr);
            
            // Validate dates
            if (endDate.before(startDate)) {
                out.println("<script>alert('End date cannot be before start date!'); window.history.back();</script>");
                return;
            }
            
            // Create medicine object
            Medicine medicine = new Medicine();
            medicine.setUserId(user.getUserId());
            medicine.setMedicineName(medicineName.trim());
            medicine.setDosage(dosage.trim());
            medicine.setTime(time);
            medicine.setFrequency(frequency != null ? frequency : "Once");
            medicine.setStartDate(startDate);
            medicine.setEndDate(endDate);
            medicine.setNotes(notes != null ? notes.trim() : "");
            
            // Add to database
            MedicineDAO medicineDAO = new MedicineDAO();
            if (medicineDAO.addMedicine(medicine)) {
                out.println("<script>alert('Medicine added successfully!'); window.location.href='dashboard.html';</script>");
            } else {
                out.println("<script>alert('Failed to add medicine! Please try again.'); window.history.back();</script>");
            }
            
        } catch (ParseException e) {
            out.println("<script>alert('Invalid time format! Please use HH:MM format.'); window.history.back();</script>");
        } catch (Exception e) {
            out.println("<script>alert('An error occurred: " + e.getMessage() + "'); window.history.back();</script>");
            e.printStackTrace();
        } finally {
            out.close();
        }
    }
}