import React, { createContext, useState, useCallback } from 'react';
import { message } from 'antd';
import { useData } from './DataContext';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const { fetchTrainees } = useData();
  const [isAuthenticated, setIsAuthenticated] = useState(false); // Start as not authenticated
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  // Login function that always succeeds (no actual authentication)
  const login = useCallback(async (email, password) => {
    try {
      setLoading(true);
      
      // Create user based on email or use default
      const userData = {
        id: Date.now(),
        name: email ? email.split('@')[0] : "Guest User",
        email: email || "guest@hostel.com",
        role: "user"
      };
      
      setUser(userData);
      setIsAuthenticated(true);
      message.success("Login successful");
      
      // Fetch trainees data
      await fetchTrainees();
      
      return true;
    } catch (error) {
      console.error("Login error:", error);
      message.error("Login failed");
      return false;
    } finally {
      setLoading(false);
    }
  }, [fetchTrainees]);

  // Dummy logout function that does nothing (since we're always public)
  const logout = useCallback(() => {
    message.success("Public access mode - logout not required");
  }, []);

  return (
    <AuthContext.Provider 
      value={{ 
        isAuthenticated, 
        user, 
        loading,
        login, 
        logout,
        setUser // Optional for user updates
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
