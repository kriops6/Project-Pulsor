import React, { useState, useRef, useEffect } from 'react';

export default function Header({ user, onLogout, onNavigate }) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  // Close dropdown if clicked outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [dropdownRef]);


  const handleMenuItemClick = (action, value = null) => {
    setIsDropdownOpen(false); // Close dropdown after clicking
    if (action === 'logout') {
      onLogout();
    } else if (action === 'profile' || action === 'account-settings') { // Both now navigate to Profile
      onNavigate('Profile');
    }
    console.log(`Header menu item clicked: ${action}` + (value ? ` - ${value}` : ''));
  };

  // Placeholder for user's profile picture or initials
  const getProfileDisplay = () => {
    if (user && user.profilePictureUrl) {
      return (
        <img
          src={user.profilePictureUrl}
          alt={user.full_name || 'User'}
          className="w-10 h-10 rounded-full object-cover border-2 border-gray-400"
        />
      );
    } else if (user && user.full_name) {
      // Display initials if no picture
      const initials = user.full_name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
      return (
        <div className="w-10 h-10 rounded-full bg-gray-500 flex items-center justify-center text-white font-bold text-lg">
          {initials}
        </div>
      );
    }
    // Fallback if no user info
    return (
      <div className="w-10 h-10 rounded-full bg-gray-400 flex items-center justify-center text-white text-lg">
        ?
      </div>
    );
  };

  return (
    <div className="absolute top-8 right-8 z-30" ref={dropdownRef}>
      <div className="relative">
        <button
          onClick={toggleDropdown}
          className="flex items-center space-x-2 focus:outline-none"
          aria-label="User menu"
        >
          {getProfileDisplay()}
          {user && user.full_name && (
            <span className="hidden md:inline text-gray-800 font-semibold">
              {user.full_name}
            </span>
          )}
          <svg className={`w-4 h-4 text-gray-600 transform transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
          </svg>
        </button>

        {isDropdownOpen && (
          <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 ring-1 ring-black ring-opacity-5 focus:outline-none font-spacegrotesk">
            <button
              onClick={() => handleMenuItemClick('profile')}
              className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
            >
              Profile
            </button>
            <button
              onClick={() => handleMenuItemClick('account-settings')}
              className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
            >
              Account Settings
            </button>
            {/* Removed Themes and Text Size menu items */}
            <div className="border-t border-gray-100 my-1"></div>
            <button
              onClick={() => handleMenuItemClick('logout')}
              className="block px-4 py-2 text-sm text-red-600 hover:bg-red-50 w-full text-left"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
