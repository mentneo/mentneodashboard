import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export function useTheme() {
  return useContext(ThemeContext);
}

export function ThemeProvider({ children }) {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    // Check local storage for saved preference on initial load
    const savedTheme = localStorage.getItem('mentneo-theme');
    
    if (savedTheme) {
      setDarkMode(savedTheme === 'dark');
    } else {
      // Check system preference as fallback
      const prefersDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setDarkMode(prefersDarkMode);
    }
  }, []);

  // Update document and save preference whenever theme changes
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('mentneo-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('mentneo-theme', 'light');
    }
  }, [darkMode]);

  function toggleTheme() {
    setDarkMode(prevMode => !prevMode);
  }

  const value = {
    darkMode,
    toggleTheme
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}
