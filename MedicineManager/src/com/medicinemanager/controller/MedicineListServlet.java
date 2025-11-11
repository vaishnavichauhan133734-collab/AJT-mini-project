package com.medicinemanager.controller;

import com.medicinemanager.dao.MedicineDAO;
import com.medicinemanager.model.Medicine;
import com.medicinemanager.model.User;
import javax.servlet.*;
import javax.servlet.http.*;
import java.io.IOException;
import java.io.PrintWriter;
import java.util.List;

public class MedicineListServlet extends HttpServlet {
    
    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        response.setContentType("application/json;charset=UTF-8");
        PrintWriter out = response.getWriter();
        
        // Check if user is logged in
        HttpSession session = request.getSession(false);
        if (session == null || session.getAttribute("user") == null) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            out.println("{\"error\": \"Please login first\"}");
            return;
        }
        
        User user = (User) session.getAttribute("user");
        
        try {
            MedicineDAO medicineDAO = new MedicineDAO();
            List<Medicine> medicines = medicineDAO.getMedicinesByUser(user.getUserId());
            
            // Convert to JSON
            StringBuilder json = new StringBuilder();
            json.append("{\"medicines\": [");
            
            for (int i = 0; i < medicines.size(); i++) {
                Medicine med = medicines.get(i);
                if (i > 0) json.append(",");
                
                json.append("{")
                    .append("\"id\": ").append(med.getMedicineId()).append(",")
                    .append("\"name\": \"").append(escapeJson(med.getMedicineName())).append("\",")
                    .append("\"dosage\": \"").append(escapeJson(med.getDosage())).append("\",")
                    .append("\"time\": \"").append(med.getTime()).append("\",")
                    .append("\"frequency\": \"").append(escapeJson(med.getFrequency())).append("\",")
                    .append("\"startDate\": \"").append(med.getStartDate()).append("\",")
                    .append("\"endDate\": \"").append(med.getEndDate()).append("\",")
                    .append("\"notes\": \"").append(escapeJson(med.getNotes() != null ? med.getNotes() : "")).append("\"")
                    .append("}");
            }
            
            json.append("]}");
            out.println(json.toString());
            
        } catch (Exception e) {
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            out.println("{\"error\": \"Failed to fetch medicines\"}");
            e.printStackTrace();
        } finally {
            out.close();
        }
    }
    
    private String escapeJson(String str) {
        if (str == null) return "";
        return str.replace("\\", "\\\\")
                  .replace("\"", "\\\"")
                  .replace("\n", "\\n")
                  .replace("\r", "\\r")
                  .replace("\t", "\\t");
    }
}