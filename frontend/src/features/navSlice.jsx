import { createSlice } from '@reduxjs/toolkit';

export const VALID_SCENES = ['universe', 'axum', 'lalibela', 'soc'];

const getStoredDarkMode = () => {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem('portfolio-theme') !== 'light';
  } catch {
    return true;
  }
};

const getStoredScene = () => {
  if (typeof window === 'undefined') return 'universe';
  try {
    const saved = window.sessionStorage.getItem('portfolio-bg-scene');
    return VALID_SCENES.includes(saved) ? saved : 'universe';
  } catch {
    return 'universe';
  }
};

export const navSlice = createSlice({
  name: 'nav',
  initialState: {
    activeSection: 'home',
    darkMode: getStoredDarkMode(),
    backgroundScene: getStoredScene(),
  },
  reducers: {
    setActiveSection: (state, action) => { state.activeSection = action.payload; },
    toggleDarkMode: (state) => { state.darkMode = !state.darkMode; },
    setBackgroundScene: (state, action) => {
      const next = VALID_SCENES.includes(action.payload) ? action.payload : 'universe';
      state.backgroundScene = next;
      if (typeof window !== 'undefined') {
        try {
          window.sessionStorage.setItem('portfolio-bg-scene', next);
        } catch {
          // Ignore storage errors
        }
      }
    },
  },
});

export const { setActiveSection, toggleDarkMode, setBackgroundScene } = navSlice.actions;
export default navSlice.reducer;
