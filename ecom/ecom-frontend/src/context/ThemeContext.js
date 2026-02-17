import React, { createContext, useState, useEffect } from 'react';

export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const STORAGE_KEY = 'theme-preference'; // keep same key as ThemeToggle
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? saved === 'dark' : false;
  });

  useEffect(() => {
    // persist as 'light' | 'dark' and set data-theme accordingly
    const themeStr = isDark ? 'dark' : 'light';
    localStorage.setItem(STORAGE_KEY, themeStr);
    document.documentElement.setAttribute('data-theme', themeStr);
  }, [isDark]);

  const toggleTheme = () => {
    setIsDark(!isDark);
  };

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
