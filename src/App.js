import React, { useState, useEffect, useContext } from 'react';
import Header from './components/Header.js';
import Sidebar from './components/Sidebar.js';
import Login from './pages/Login.js';
import SignUp from './pages/SignUp.js';
import ForgotPassword from './pages/ForgotPassword.js';
import Profile from './pages/Profile.js';
import Collaborations from './pages/Collaborations.js';
import DiscoveryFeed from './pages/DiscoveryFeed.js';
import IdeaSpace from './pages/IdeaSpace.js';
import Chalkboard from './pages/Chalkboard.js';
import { AuthContext, AuthContextProvider } from './context/AuthContext';

function App() {
  // Consume AuthContext to get authentication state and functions
  const { user, token, isAuthenticated, loading, login, logout } = useContext(AuthContext); // <-- Ensure 'loading' is destructured

  const [currentPage, setCurrentPage] = useState('login'); // Default to login page

  // Effect to navigate based on authentication state after loading
  useEffect(() => {
    if (!loading) { // Only run once initial auth check is complete
      if (isAuthenticated) {
        setCurrentPage('Profile'); // Go to profile if authenticated
      } else {
        setCurrentPage('login'); // Go to login if not authenticated
      }
    }
  }, [loading, isAuthenticated]); // Re-run when loading or isAuthenticated changes

  // These handlers now simply wrap the context's login/logout functions
  const handleLogin = (userData, jwtToken) => {
    login(userData, jwtToken); // Call the context's login function
    setCurrentPage('Profile'); // Navigate to profile after login
  };

  const handleLogout = () => {
    logout(); // Call the context's logout function
    setCurrentPage('login'); // Navigate back to login page
  };

  const handleNavigate = (page) => {
    setCurrentPage(page);
  };

  const renderPage = () => {
    // Show a loading indicator until authentication state is determined
    if (loading) {
      return (
        <div className="flex items-center justify-center h-full text-lg text-gray-600">
          Loading authentication...
        </div>
      );
    }

    if (!isAuthenticated) {
      switch (currentPage) {
        case 'signup':
          return <SignUp onLoginSuccess={handleLogin} onNavigate={handleNavigate} />;
        case 'forgot-password':
          return <ForgotPassword onNavigate={handleNavigate} />;
        default:
          return <Login onLoginSuccess={handleLogin} onNavigate={handleNavigate} />;
      }
    } else {
      switch (currentPage) {
        case 'Profile':
          return <Profile />;
        case 'Collaborations':
          return <Collaborations />;
        case 'Discovery Feed':
          return <DiscoveryFeed />;
        case 'IdeaSpace':
          return <IdeaSpace />;
        case 'Chalkboard':
          // Pass the user object and auth loading state from AuthContext to Chalkboard
          return <Chalkboard currentUser={user} authLoading={loading} />; // <-- Pass 'loading' as authLoading prop
        default:
          return <Profile />; // Default authenticated view
      }
    }
  };

  return (
    // The main App component's structure
    <div className="flex h-screen bg-gray-50">
      {isAuthenticated && (
        <Sidebar activePage={currentPage} onMenuClick={handleNavigate} />
      )}
      <div className="flex-1 flex flex-col overflow-hidden">
        {isAuthenticated && user && ( // Only show header if authenticated and user data exists
          <Header user={user} onLogout={handleLogout} onNavigate={handleNavigate} />
        )}
        <main className="flex-1 overflow-y-auto">
          {renderPage()}
        </main>
      </div>
    </div>
  );
}

// This wrapper component will provide AuthContext to the entire App
export default function AppWrapper() {
  return (
    <AuthContextProvider>
      <App />
    </AuthContextProvider>
  );
}