package com.medicinemanager.controller;

import com.medicinemanager.dao.MedicineDAO;
import com.medicinemanager.model.User;
import javax.servlet.*;
import javax.servlet.http.*;
import java.io.IOException;
import java.io.PrintWriter;

public class DeleteMedicineServlet extends HttpServlet {
    
    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        response.setContentType("application/json;charset=UTF-8");
        PrintWriter out = response.getWriter();
        
        // Check if user is logged in
        HttpSession session = request.getSession(false);
        if (session == null || session.getAttribute("user") == null) {
            out.println("{\"success\": false, \"message\": \"Please login first\"}");
            return;
        }
        
        try {
            String medicineIdStr = request.getParameter("medicineId");
            if (medicineIdStr == null || medicineIdStr.trim().isEmpty()) {
                out.println("{\"success\": false, \"message\": \"Medicine ID is required\"}");
                return;
            }
            
            int medicineId = Integer.parseInt(medicineIdStr);
            MedicineDAO medicineDAO = new MedicineDAO();
            
            if (medicineDAO.deleteMedicine(medicineId)) {
                out.println("{\"success\": true, \"message\": \"Medicine deleted successfully\"}");
            } else {
                out.println("{\"success\": false, \"message\": \"Failed to delete medicine\"}");
            }
            
        } catch (NumberFormatException e) {
            out.println("{\"success\": false, \"message\": \"Invalid medicine ID\"}");
        } catch (Exception e) {
            out.println("{\"success\": false, \"message\": \"An error occurred: " + e.getMessage() + "\"}");
            e.printStackTrace();
        } finally {
            out.close();
        }
    }
}