import React, { createContext, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { setTheme } from '../../store/themeSlice';

export const ThemeContext = createContext({
  theme: 'dark',
  toggleTheme: () => {},
});

export default function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => {
    return localStorage.getItem('jh-theme') || 'dark';
  });
  const dispatch = useDispatch();

  useEffect(() => {
    const html = document.documentElement;
    html.classList.remove('light', 'dark');
    html.classList.add(theme);
    html.setAttribute('data-theme', theme === 'dark' ? 'jobhunter-dark' : 'jobhunter');
    localStorage.setItem('jh-theme', theme);
    dispatch(setTheme(theme));
  }, [theme, dispatch]);

  const toggleTheme = () => {
    setThemeState(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
