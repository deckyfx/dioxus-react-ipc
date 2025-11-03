/**
 * Global Application State Store
 *
 * Using Zustand for lightweight, performant state management.
 * This store holds app-wide state like theme, user preferences, etc.
 */

import { create } from 'zustand';

interface AppState {
  // Theme
  darkMode: boolean;
  setDarkMode: (darkMode: boolean) => void;
  toggleDarkMode: () => void;

  // User (example)
  user: { name: string; email: string } | null;
  setUser: (user: { name: string; email: string } | null) => void;

  // App state
  isLoading: boolean;
  setLoading: (loading: boolean) => void;
}

/**
 * Main application store
 *
 * Usage:
 * ```tsx
 * const { darkMode, toggleDarkMode } = useAppStore();
 * ```
 */
export const useAppStore = create<AppState>((set) => ({
  // Theme state
  darkMode: false,
  setDarkMode: (darkMode) => set({ darkMode }),
  toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),

  // User state
  user: null,
  setUser: (user) => set({ user }),

  // App state
  isLoading: false,
  setLoading: (isLoading) => set({ isLoading }),
}));
