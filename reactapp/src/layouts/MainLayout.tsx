/**
 * MainLayout - App layout with sidebar navigation
 *
 * Provides consistent layout structure with:
 * - Sidebar navigation
 * - Main content area with <Outlet /> for nested routes
 * - Bottom tab navigation for mobile
 * - Theme toggle and close button
 */

import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { useRustIPC } from '@deckyfx/dioxus-react-bridge';
import * as Switch from '@radix-ui/react-switch';
import { MoonIcon, SunIcon } from '@radix-ui/react-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHome, faGear, faXmark } from '@fortawesome/free-solid-svg-icons';

export default function MainLayout() {
  const { darkMode, toggleDarkMode } = useAppStore();
  const { fetch } = useRustIPC();
  const location = useLocation();

  const handleClose = async () => {
    try {
      await fetch('ipc://system/close', { method: 'POST' });
    } catch (error) {
      console.error("Failed to close application:", error);
    }
  };

  const isActive = (path: string) => location.pathname === path;

  const navItems = [
    { path: '/', label: 'Home', icon: faHome },
    { path: '/settings', label: 'Settings', icon: faGear },
  ];

  return (
    <div className={`min-h-screen flex ${darkMode ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'}`}>
      {/* Sidebar - Hidden on mobile, shown on desktop */}
      <aside className={`hidden md:flex w-64 flex-col ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-200'} border-r`}>
        {/* Header */}
        <div className="p-4 border-b border-gray-700">
          <h1 className="text-xl font-bold">React + Rust</h1>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
                isActive(item.path)
                  ? darkMode
                    ? 'bg-blue-600 text-white'
                    : 'bg-blue-500 text-white'
                  : darkMode
                  ? 'hover:bg-gray-700 text-gray-300'
                  : 'hover:bg-gray-200 text-gray-700'
              }`}
            >
              <FontAwesomeIcon icon={item.icon} />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Controls */}
        <div className="p-4 border-t border-gray-700 space-y-3">
          {/* Dark Mode Toggle */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <SunIcon className={`w-4 h-4 ${darkMode ? 'text-gray-400' : 'text-yellow-500'}`} />
              <span className="text-sm">Theme</span>
            </div>
            <Switch.Root
              checked={darkMode}
              onCheckedChange={toggleDarkMode}
              className="w-11 h-6 bg-gray-300 rounded-full relative data-[state=checked]:bg-blue-600 transition-colors"
            >
              <Switch.Thumb className="block w-5 h-5 bg-white rounded-full transition-transform translate-x-0.5 data-[state=checked]:translate-x-[22px]" />
            </Switch.Root>
            <MoonIcon className={`w-4 h-4 ${darkMode ? 'text-blue-400' : 'text-gray-400'}`} />
          </div>

          {/* Close Button */}
          <button
            onClick={handleClose}
            className={`w-full px-4 py-2 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 ${
              darkMode
                ? 'bg-red-600 hover:bg-red-700 text-white'
                : 'bg-red-500 hover:bg-red-600 text-white'
            }`}
          >
            <FontAwesomeIcon icon={faXmark} />
            Close App
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Mobile Header */}
        <header className={`md:hidden flex items-center justify-between p-4 border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
          <h1 className="text-xl font-bold">React + Rust</h1>
          <div className="flex items-center gap-2">
            <Switch.Root
              checked={darkMode}
              onCheckedChange={toggleDarkMode}
              className="w-11 h-6 bg-gray-300 rounded-full relative data-[state=checked]:bg-blue-600 transition-colors"
            >
              <Switch.Thumb className="block w-5 h-5 bg-white rounded-full transition-transform translate-x-0.5 data-[state=checked]:translate-x-[22px]" />
            </Switch.Root>
            <button onClick={handleClose} className="p-2 rounded-lg bg-red-500 text-white">
              <FontAwesomeIcon icon={faXmark} />
            </button>
          </div>
        </header>

        {/* Content Area - Scrollable */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>

        {/* Bottom Tab Navigation - Mobile Only */}
        <nav className={`md:hidden flex items-center justify-around p-3 border-t ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-gray-50'}`}>
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-colors ${
                isActive(item.path)
                  ? darkMode
                    ? 'text-blue-400'
                    : 'text-blue-600'
                  : darkMode
                  ? 'text-gray-400'
                  : 'text-gray-600'
              }`}
            >
              <FontAwesomeIcon icon={item.icon} className="w-5 h-5" />
              <span className="text-xs">{item.label}</span>
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
