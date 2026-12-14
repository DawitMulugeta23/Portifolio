import { createSlice } from '@reduxjs/toolkit';

const getStoredDarkMode = () => {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem('portfolio-theme') !== 'light';
  } catch {
    return true;
  }
};

export const navSlice = createSlice({
  name: 'nav',
  initialState: {
    activeSection: 'home',
    darkMode: getStoredDarkMode(),
  },
  reducers: {
    setActiveSection: (state, action) => { state.activeSection = action.payload; },
    toggleDarkMode: (state) => { state.darkMode = !state.darkMode; },
  },
});

export const { setActiveSection, toggleDarkMode } = navSlice.actions;
export default navSlice.reducer;
