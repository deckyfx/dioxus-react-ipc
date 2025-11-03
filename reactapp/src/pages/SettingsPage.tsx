/**
 * SettingsPage - App settings and preferences
 *
 * Demonstrates Zustand state management
 */

import { useAppStore } from '../store/useAppStore';
import * as Switch from '@radix-ui/react-switch';
import { MoonIcon, SunIcon } from '@radix-ui/react-icons';

export default function SettingsPage() {
  const { darkMode, toggleDarkMode, user, setUser } = useAppStore();

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className={`text-4xl font-bold mb-6 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
        Settings
      </h1>

      <p className={`text-lg mb-8 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
        Manage your app preferences. Changes are stored in Zustand state.
      </p>

      {/* Appearance Section */}
      <div className={`p-6 rounded-lg mb-6 ${darkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
        <h2 className={`text-2xl font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
          Appearance
        </h2>

        <div className="flex items-center justify-between">
          <div>
            <h3 className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>
              Dark Mode
            </h3>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Toggle between light and dark themes
            </p>
          </div>
          <div className="flex items-center gap-3">
            <SunIcon className={`w-5 h-5 ${darkMode ? 'text-gray-400' : 'text-yellow-500'}`} />
            <Switch.Root
              checked={darkMode}
              onCheckedChange={toggleDarkMode}
              className="w-11 h-6 bg-gray-300 rounded-full relative data-[state=checked]:bg-blue-600 transition-colors"
            >
              <Switch.Thumb className="block w-5 h-5 bg-white rounded-full transition-transform translate-x-0.5 data-[state=checked]:translate-x-[22px]" />
            </Switch.Root>
            <MoonIcon className={`w-5 h-5 ${darkMode ? 'text-blue-400' : 'text-gray-400'}`} />
          </div>
        </div>
      </div>

      {/* User Profile Section */}
      <div className={`p-6 rounded-lg mb-6 ${darkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
        <h2 className={`text-2xl font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
          User Profile
        </h2>

        {!user ? (
          <div>
            <p className={`mb-4 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              No user logged in. This demonstrates Zustand state management.
            </p>
            <button
              onClick={() => setUser({ name: 'John Doe', email: 'john@example.com' })}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                darkMode
                  ? 'bg-blue-600 hover:bg-blue-700 text-white'
                  : 'bg-blue-500 hover:bg-blue-600 text-white'
              }`}
            >
              Simulate Login
            </button>
          </div>
        ) : (
          <div>
            <div className={`p-4 rounded mb-4 ${darkMode ? 'bg-gray-900' : 'bg-white'}`}>
              <p className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                {user.name}
              </p>
              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                {user.email}
              </p>
            </div>
            <button
              onClick={() => setUser(null)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                darkMode
                  ? 'bg-red-600 hover:bg-red-700 text-white'
                  : 'bg-red-500 hover:bg-red-600 text-white'
              }`}
            >
              Logout
            </button>
          </div>
        )}
      </div>

      {/* About Section */}
      <div className={`p-6 rounded-lg ${darkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
        <h2 className={`text-2xl font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
          About
        </h2>
        <p className={`mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
          <strong>Version:</strong> 1.0.0
        </p>
        <p className={`mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
          <strong>Framework:</strong> React 19 + Dioxus
        </p>
        <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>
          <strong>State Management:</strong> Zustand
        </p>
      </div>
    </div>
  );
}
