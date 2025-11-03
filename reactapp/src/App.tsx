import { RustIPCProvider, IPCReady } from "@deckyfx/dioxus-react-bridge";
import { useAppStore } from './store/useAppStore';
import AssetLoaderSample from './components/AssetLoaderSample';
import PingPongSample from './components/PingPongSample';
import EventListenerSample from './components/EventListenerSample';

/**
 * App - Root component
 *
 * Comprehensive showcase of dioxus-ipc-bridge two-way communication:
 * 1. Dynamic asset loading (GET requests)
 * 2. Ping-pong request/response (POST requests)
 * 3. Event listeners (Rust → JS signals via channels)
 */
export default function App() {
  const { darkMode, toggleDarkMode } = useAppStore();

  return (
    <IPCReady>
      <RustIPCProvider>
        <div className={`min-h-screen ${darkMode ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'}`}>
          {/* Header */}
          <header className={`border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'} p-6`}>
            <div className="max-w-6xl mx-auto flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold mb-2">
                  Dioxus IPC Bridge Demo
                </h1>
                <p className={`text-lg ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  Two-Way Communication Samples: JS ↔ Rust
                </p>
              </div>
              <button
                onClick={toggleDarkMode}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  darkMode
                    ? 'bg-gray-700 hover:bg-gray-600 text-white'
                    : 'bg-gray-200 hover:bg-gray-300 text-gray-900'
                }`}
              >
                {darkMode ? '☀️ Light' : '🌙 Dark'}
              </button>
            </div>
          </header>

          {/* Main Content */}
          <main className="max-w-6xl mx-auto p-6 space-y-6">
            {/* Asset Loading Sample */}
            <AssetLoaderSample />

            {/* Ping-Pong Request/Response Sample */}
            <PingPongSample />

            {/* Event Listener Sample */}
            <EventListenerSample />

            {/* Features Summary */}
            <section className={`p-6 rounded-lg ${darkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
              <h2 className={`text-2xl font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                Features Demonstrated
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className={`p-4 rounded-lg ${darkMode ? 'bg-gray-900' : 'bg-white'}`}>
                  <h3 className={`font-semibold mb-2 ${darkMode ? 'text-green-400' : 'text-green-600'}`}>
                    Request → Response
                  </h3>
                  <ul className={`text-sm space-y-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    <li>• HTTP-like IPC with fetch() API</li>
                    <li>• GET requests for data retrieval</li>
                    <li>• POST requests with JSON body</li>
                    <li>• Path parameters (/greeting/:name)</li>
                    <li>• Query parameters (?lang=es)</li>
                    <li>• Promise-based async communication</li>
                  </ul>
                </div>

                <div className={`p-4 rounded-lg ${darkMode ? 'bg-gray-900' : 'bg-white'}`}>
                  <h3 className={`font-semibold mb-2 ${darkMode ? 'text-blue-400' : 'text-blue-600'}`}>
                    Signal → Listener
                  </h3>
                  <ul className={`text-sm space-y-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    <li>• Rust → JS event emission</li>
                    <li>• Channel-based pub/sub pattern</li>
                    <li>• Real-time updates from Rust</li>
                    <li>• Multiple listeners per channel</li>
                    <li>• Background task streaming</li>
                    <li>• Event-driven state updates</li>
                  </ul>
                </div>

                <div className={`p-4 rounded-lg ${darkMode ? 'bg-gray-900' : 'bg-white'}`}>
                  <h3 className={`font-semibold mb-2 ${darkMode ? 'text-purple-400' : 'text-purple-600'}`}>
                    Dynamic Assets
                  </h3>
                  <ul className={`text-sm space-y-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    <li>• Load embedded Rust assets</li>
                    <li>• Dynamic resource management</li>
                    <li>• Base64 encoded data transfer</li>
                    <li>• Multiple asset types support</li>
                    <li>• On-demand loading</li>
                    <li>• Type-safe asset handling</li>
                  </ul>
                </div>

                <div className={`p-4 rounded-lg ${darkMode ? 'bg-gray-900' : 'bg-white'}`}>
                  <h3 className={`font-semibold mb-2 ${darkMode ? 'text-orange-400' : 'text-orange-600'}`}>
                    Hybrid Communication
                  </h3>
                  <ul className={`text-sm space-y-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    <li>• Combine request + event patterns</li>
                    <li>• State management across boundaries</li>
                    <li>• Bidirectional data flow</li>
                    <li>• Real-time synchronization</li>
                    <li>• Error handling & recovery</li>
                    <li>• Type-safe serialization</li>
                  </ul>
                </div>
              </div>
            </section>
          </main>

          {/* Footer */}
          <footer className={`border-t ${darkMode ? 'border-gray-700' : 'border-gray-200'} p-6 mt-12`}>
            <div className="max-w-6xl mx-auto text-center">
              <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>
                Built with Dioxus + React + dioxus-ipc-bridge
              </p>
            </div>
          </footer>
        </div>
      </RustIPCProvider>
    </IPCReady>
  );
}
