/**
 * HomePage - Minimal showcase of dioxus-react-bridge features
 */

import { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { useRustIPC, useRustEventListener } from '@deckyfx/dioxus-react-bridge';

export default function HomePage() {
  const { darkMode } = useAppStore();
  const { fetch, isReady } = useRustIPC();
  const [greeting, setGreeting] = useState<string>('');
  const [count, setCount] = useState<number>(0);

  // Listen to heartbeat events from Rust
  const heartbeat = useRustEventListener('rust:heartbeat');

  const handleGreeting = async () => {
    try {
      const response = await fetch('ipc://greeting', {
        method: 'POST',
        body: { name: 'React User' }
      });

      if (response.status === 200) {
        setGreeting(response.body.message || 'Hello from Rust!');
      }
    } catch (error) {
      console.error('Failed to get greeting:', error);
      setGreeting('Error: ' + (error as Error).message);
    }
  };

  const handleIncrement = async () => {
    try {
      const response = await fetch('ipc://counter/increment', {
        method: 'POST'
      });

      if (response.status === 200) {
        setCount(response.body.count || count + 1);
      }
    } catch (error) {
      console.error('Failed to increment:', error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <header>
        <h1 className={`text-5xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
          dioxus-react-bridge
        </h1>
        <p className={`text-xl ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
          Minimal showcase of React ↔ Rust IPC communication
        </p>
      </header>

      {/* IPC Status */}
      <section className={`p-6 rounded-lg ${darkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
        <h2 className={`text-2xl font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
          IPC Status
        </h2>
        <div className="flex items-center gap-3">
          <div className={`w-3 h-3 rounded-full ${isReady ? 'bg-green-500' : 'bg-red-500'}`} />
          <span className={darkMode ? 'text-gray-300' : 'text-gray-700'}>
            {isReady ? 'Connected' : 'Disconnected'}
          </span>
        </div>
      </section>

      {/* Greeting Example */}
      <section className={`p-6 rounded-lg ${darkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
        <h2 className={`text-2xl font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
          Request/Response Pattern
        </h2>
        <p className={`mb-4 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
          Click the button to send a request to Rust and get a response
        </p>
        <button
          onClick={handleGreeting}
          className={`px-6 py-3 rounded-lg font-medium transition-colors ${
            darkMode
              ? 'bg-blue-600 hover:bg-blue-700 text-white'
              : 'bg-blue-500 hover:bg-blue-600 text-white'
          }`}
        >
          Get Greeting from Rust
        </button>
        {greeting && (
          <div className={`mt-4 p-4 rounded-lg ${darkMode ? 'bg-green-900/30 border-green-700' : 'bg-green-50 border-green-200'} border`}>
            <p className={darkMode ? 'text-green-300' : 'text-green-800'}>
              {greeting}
            </p>
          </div>
        )}
      </section>

      {/* Counter Example */}
      <section className={`p-6 rounded-lg ${darkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
        <h2 className={`text-2xl font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
          State Management
        </h2>
        <p className={`mb-4 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
          Rust maintains state, React displays it
        </p>
        <div className="flex items-center gap-4">
          <button
            onClick={handleIncrement}
            className={`px-6 py-3 rounded-lg font-medium transition-colors ${
              darkMode
                ? 'bg-purple-600 hover:bg-purple-700 text-white'
                : 'bg-purple-500 hover:bg-purple-600 text-white'
            }`}
          >
            Increment Counter
          </button>
          <div className={`px-6 py-3 rounded-lg font-mono text-2xl ${darkMode ? 'bg-gray-900 text-purple-400' : 'bg-white text-purple-600'}`}>
            {count}
          </div>
        </div>
      </section>

      {/* Event Listener Example */}
      <section className={`p-6 rounded-lg ${darkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
        <h2 className={`text-2xl font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
          Event Stream (useRustEventListener)
        </h2>
        <p className={`mb-4 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
          Listening to heartbeat events emitted by Rust every second
        </p>
        <div className={`p-4 rounded-lg font-mono ${darkMode ? 'bg-gray-900 text-blue-400' : 'bg-white text-blue-600'}`}>
          {heartbeat ? (
            <div>
              <div>Timestamp: {heartbeat.timestamp || 'N/A'}</div>
              <div>Message: {heartbeat.message || JSON.stringify(heartbeat)}</div>
            </div>
          ) : (
            <div className={darkMode ? 'text-gray-500' : 'text-gray-400'}>
              Waiting for heartbeat...
            </div>
          )}
        </div>
      </section>

      {/* Features List */}
      <section className={`p-6 rounded-lg ${darkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
        <h2 className={`text-2xl font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
          dioxus-react-bridge Features
        </h2>
        <ul className={`space-y-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
          <li>✅ Zero runtime dependencies (removed RxJS, saved ~50KB)</li>
          <li>✅ HTTP-like IPC with fetch API</li>
          <li>✅ Event streaming with useRustEventListener hook</li>
          <li>✅ Full TypeScript support</li>
          <li>✅ React 18+ compatible</li>
          <li>✅ Custom EventBridge (~2KB) for pub/sub</li>
        </ul>
      </section>
    </div>
  );
}
