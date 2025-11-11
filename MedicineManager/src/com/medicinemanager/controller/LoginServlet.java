package com.medicinemanager.controller;

import com.medicinemanager.dao.UserDAO;
import com.medicinemanager.model.User;
import javax.servlet.*;
import javax.servlet.http.*;
import java.io.IOException;
import java.io.PrintWriter;

public class LoginServlet extends HttpServlet {
    
    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        response.setContentType("text/html;charset=UTF-8");
        PrintWriter out = response.getWriter();
        
        // Get form parameters
        String email = request.getParameter("email");
        String password = request.getParameter("password");
        
        try {
            // Validate input
            if (email == null || email.trim().isEmpty() || 
                password == null || password.trim().isEmpty()) {
                
                out.println("<script>alert('Email and password are required!'); window.history.back();</script>");
                return;
            }
            
            // Authenticate user
            UserDAO userDAO = new UserDAO();
            User user = userDAO.loginUser(email.trim(), password);
            
            if (user != null) {
                // Create session
                HttpSession session = request.getSession();
                session.setAttribute("user", user);
                session.setMaxInactiveInterval(30 * 60); // 30 minutes
                
                // Redirect to dashboard
                response.sendRedirect("dashboard.html");
            } else {
                out.println("<script>alert('Invalid email or password!'); window.history.back();</script>");
            }
            
        } catch (Exception e) {
            out.println("<script>alert('An error occurred during login: " + e.getMessage() + "'); window.history.back();</script>");
            e.printStackTrace();
        } finally {
            out.close();
        }
    }
}