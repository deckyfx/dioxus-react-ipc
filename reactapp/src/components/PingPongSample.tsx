/**
 * PingPongSample - Request/Response Communication Demo
 *
 * Demonstrates bidirectional request-response pattern between JS and Rust
 */

import { useState } from 'react';
import { useAppStore } from '../store/useAppStore';

declare global {
  interface Window {
    dioxusBridge?: {
      fetch: (url: string, options?: any) => Promise<any>;
    };
  }
}

interface PingResult {
  message: string;
  server_timestamp: string;
  client_timestamp: string;
  round_trip: string;
  roundTripMs?: number;
}

interface EchoResult {
  echo: string;
  length: number;
  reversed: string;
  uppercase: string;
}

export default function PingPongSample() {
  const { darkMode } = useAppStore();
  const [pingResult, setPingResult] = useState<PingResult | null>(null);
  const [echoResult, setEchoResult] = useState<EchoResult | null>(null);
  const [echoMessage, setEchoMessage] = useState('Hello from React!');
  const [loading, setLoading] = useState(false);

  const sendPing = async () => {
    const startTime = Date.now();
    const clientTimestamp = new Date().toISOString();

    try {
      setLoading(true);
      const response = await window.dioxusBridge!.fetch('ipc://ping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: { timestamp: clientTimestamp }
      });

      if (response.status === 200) {
        const roundTripMs = Date.now() - startTime;
        setPingResult({
          ...response.body,
          roundTripMs
        });
      }
    } catch (err) {
      console.error('Ping failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const sendEcho = async () => {
    try {
      setLoading(true);
      const response = await window.dioxusBridge!.fetch('ipc://echo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: { message: echoMessage }
      });

      if (response.status === 200) {
        setEchoResult(response.body);
      }
    } catch (err) {
      console.error('Echo failed:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className={`p-6 rounded-lg ${darkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
      <h2 className={`text-2xl font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
        2. Ping-Pong Request/Response
      </h2>
      <p className={`mb-4 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
        Send requests to Rust and receive immediate responses with POST requests
      </p>

      {/* Ping Demo */}
      <div className="mb-6">
        <h3 className={`text-lg font-semibold mb-3 ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
          Ping Service
        </h3>
        <button
          onClick={sendPing}
          disabled={loading}
          className={`px-6 py-3 rounded-lg font-medium transition-colors ${
            darkMode
              ? 'bg-purple-600 hover:bg-purple-700 text-white disabled:bg-gray-700'
              : 'bg-purple-500 hover:bg-purple-600 text-white disabled:bg-gray-300'
          }`}
        >
          Send Ping
        </button>

        {pingResult && (
          <div className={`mt-4 p-4 rounded-lg ${darkMode ? 'bg-purple-900/30 border-purple-700' : 'bg-purple-50 border-purple-200'} border`}>
            <p className={`font-mono ${darkMode ? 'text-purple-300' : 'text-purple-800'}`}>
              → {pingResult.message.toUpperCase()}
            </p>
            <div className={`mt-2 space-y-1 text-sm ${darkMode ? 'text-purple-200' : 'text-purple-700'}`}>
              <p>Round Trip: <span className="font-bold">{pingResult.roundTripMs}ms</span></p>
              <p>Client Time: {pingResult.client_timestamp}</p>
              <p>Server Time: {pingResult.server_timestamp}</p>
            </div>
          </div>
        )}
      </div>

      {/* Echo Demo */}
      <div>
        <h3 className={`text-lg font-semibold mb-3 ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
          Echo Service
        </h3>
        <div className="flex gap-3 mb-3">
          <input
            type="text"
            value={echoMessage}
            onChange={(e) => setEchoMessage(e.target.value)}
            placeholder="Enter message to echo"
            className={`flex-1 px-4 py-2 rounded-lg ${
              darkMode
                ? 'bg-gray-900 text-white border-gray-700'
                : 'bg-white text-gray-900 border-gray-300'
            } border`}
          />
          <button
            onClick={sendEcho}
            disabled={loading || !echoMessage.trim()}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              darkMode
                ? 'bg-green-600 hover:bg-green-700 text-white disabled:bg-gray-700'
                : 'bg-green-500 hover:bg-green-600 text-white disabled:bg-gray-300'
            }`}
          >
            Send Echo
          </button>
        </div>

        {echoResult && (
          <div className={`p-4 rounded-lg ${darkMode ? 'bg-green-900/30 border-green-700' : 'bg-green-50 border-green-200'} border space-y-2`}>
            <div>
              <span className={`font-medium ${darkMode ? 'text-green-200' : 'text-green-800'}`}>Echo: </span>
              <span className={`font-mono ${darkMode ? 'text-green-300' : 'text-green-700'}`}>{echoResult.echo}</span>
            </div>
            <div>
              <span className={`font-medium ${darkMode ? 'text-green-200' : 'text-green-800'}`}>Length: </span>
              <span className={darkMode ? 'text-green-300' : 'text-green-700'}>{echoResult.length} characters</span>
            </div>
            <div>
              <span className={`font-medium ${darkMode ? 'text-green-200' : 'text-green-800'}`}>Reversed: </span>
              <span className={`font-mono ${darkMode ? 'text-green-300' : 'text-green-700'}`}>{echoResult.reversed}</span>
            </div>
            <div>
              <span className={`font-medium ${darkMode ? 'text-green-200' : 'text-green-800'}`}>Uppercase: </span>
              <span className={`font-mono ${darkMode ? 'text-green-300' : 'text-green-700'}`}>{echoResult.uppercase}</span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
