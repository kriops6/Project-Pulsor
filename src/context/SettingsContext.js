import React, { createContext, useState, useEffect, useContext } from 'react';

// Create the context
const SettingsContext = createContext();

// Create a custom hook to use the settings context easily
export const useSettings = () => {
  return useContext(SettingsContext);
};

// Create the Settings Provider component
export const SettingsProvider = ({ children }) => {
  // Initialize state from localStorage or default values
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'light';
  });
  const [textSize, setTextSize] = useState(() => {
    return localStorage.getItem('textSize') || 'medium'; // 'small', 'medium', 'large'
  });

  // Apply theme and text size classes to the body element
  useEffect(() => {
    const body = document.body;
    // Remove previous theme/text size classes
    body.classList.remove('theme-light', 'theme-dark', 'text-small', 'text-medium', 'text-large');

    // Add current theme class
    body.classList.add(`theme-${theme}`);

    // Add current text size class
    body.classList.add(`text-${textSize}`);

    // Store settings in localStorage
    localStorage.setItem('theme', theme);
    localStorage.setItem('textSize', textSize);
  }, [theme, textSize]); // Re-run effect when theme or textSize changes

  // Functions to update settings
  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const changeTextSize = (size) => {
    setTextSize(size);
  };

  // Provide the context value to children
  const value = {
    theme,
    textSize,
    toggleTheme,
    changeTextSize,
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
};
