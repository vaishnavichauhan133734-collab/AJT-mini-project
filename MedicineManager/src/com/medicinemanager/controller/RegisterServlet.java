package com.medicinemanager.controller;

import com.medicinemanager.dao.UserDAO;
import com.medicinemanager.model.User;
import javax.servlet.*;
import javax.servlet.http.*;
import java.io.IOException;
import java.io.PrintWriter;

public class RegisterServlet extends HttpServlet {
    
    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        response.setContentType("text/html;charset=UTF-8");
        PrintWriter out = response.getWriter();
        
        // Get form parameters
        String name = request.getParameter("name");
        String email = request.getParameter("email");
        String password = request.getParameter("password");
        String confirmPassword = request.getParameter("confirmPassword");
        
        try {
            // Validate input
            if (name == null || name.trim().isEmpty() || 
                email == null || email.trim().isEmpty() || 
                password == null || password.trim().isEmpty()) {
                
                out.println("<script>alert('All fields are required!'); window.history.back();</script>");
                return;
            }
            
            if (!password.equals(confirmPassword)) {
                out.println("<script>alert('Passwords do not match!'); window.history.back();</script>");
                return;
            }
            
            if (password.length() < 6) {
                out.println("<script>alert('Password must be at least 6 characters long!'); window.history.back();</script>");
                return;
            }
            
            // Create user object
            User user = new User(name.trim(), email.trim(), password);
            UserDAO userDAO = new UserDAO();
            
            // Check if email already exists
            if (userDAO.emailExists(user.getEmail())) {
                out.println("<script>alert('Email already registered! Please use a different email.'); window.history.back();</script>");
                return;
            }
            
            // Register user
            if (userDAO.registerUser(user)) {
                out.println("<script>alert('Registration successful! Please login.'); window.location.href='login.html';</script>");
            } else {
                out.println("<script>alert('Registration failed! Please try again.'); window.history.back();</script>");
            }
            
        } catch (Exception e) {
            out.println("<script>alert('An error occurred: " + e.getMessage() + "'); window.history.back();</script>");
            e.printStackTrace();
        } finally {
            out.close();
        }
    }
}