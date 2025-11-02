import React, { createContext, useState, useEffect } from 'react';

// Create the Auth Context
export const AuthContext = createContext(null);

// Create the Auth Provider component
export const AuthContextProvider = ({ children }) => {
  const [user, setUser] = useState(null); // Stores user data from backend (e.g., { id, full_name, email })
  const [token, setToken] = useState(null); // Stores the JWT from backend
  const [isAuthenticated, setIsAuthenticated] = useState(false); // Derived from user/token presence
  const [loading, setLoading] = useState(true); // Indicates if the initial auth check is complete

  useEffect(() => {
    // Attempt to load user and token from localStorage on initial mount
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('token');

    if (storedUser && storedToken) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setToken(storedToken);
        setIsAuthenticated(true);
      } catch (e) {
        console.error("Failed to parse user data or token from localStorage, clearing data:", e);
        // Clear invalid data if parsing fails
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        setUser(null);
        setToken(null);
        setIsAuthenticated(false);
      }
    }
    setLoading(false); // Initial loading complete, state has been determined
  }, []); // Empty dependency array means this effect runs only once on mount

  // Function to handle user login
  const login = (userData, jwtToken) => {
    setUser(userData);
    setToken(jwtToken);
    setIsAuthenticated(true);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', jwtToken);
    console.log("AuthContext: User logged in and data stored.");
  };

  // Function to handle user logout
  const logout = () => {
    setUser(null);
    setToken(null);
    setIsAuthenticated(false);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    console.log("AuthContext: User logged out and data cleared.");
  };

  // The value provided by the context to its children
  const authContextValue = {
    user, // The user object (null if not logged in)
    token, // The JWT (null if not logged in)
    isAuthenticated, // Boolean indicating login status
    loading, // Boolean indicating if initial auth check is still running
    login, // Function to log in a user
    logout, // Function to log out a user
  };

  return (
    <AuthContext.Provider value={authContextValue}>
      {children}
    </AuthContext.Provider>
  );
};
