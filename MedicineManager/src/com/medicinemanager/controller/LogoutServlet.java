package com.medicinemanager.controller;

import javax.servlet.*;
import javax.servlet.http.*;
import java.io.IOException;
import java.io.PrintWriter;

public class LogoutServlet extends HttpServlet {
    
    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        response.setContentType("text/html;charset=UTF-8");
        PrintWriter out = response.getWriter();
        
        try {
            // Invalidate session
            HttpSession session = request.getSession(false);
            if (session != null) {
                session.invalidate();
            }
            
            // Redirect to login page
            out.println("<script>alert('Logged out successfully!'); window.location.href='login.html';</script>");
            
        } catch (Exception e) {
            out.println("<script>alert('Error during logout!'); window.location.href='login.html';</script>");
            e.printStackTrace();
        } finally {
            out.close();
        }
    }
}