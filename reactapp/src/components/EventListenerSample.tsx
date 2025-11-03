/**
 * EventListenerSample - Signal/Channel Communication Demo
 *
 * Demonstrates listening to events emitted from Rust via channels
 */

import { useState, useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';

declare global {
  interface Window {
    dioxusBridge?: {
      fetch: (url: string, options?: any) => Promise<any>;
      IPCBridge?: {
        on: (channel: string, callback: (data: any) => void) => void;
        off: (channel: string, callback: (data: any) => void) => void;
      };
    };
  }
}

interface HeartbeatEvent {
  timestamp: string;
  message: string;
  count: number;
}

interface CounterEvent {
  count: number;
  timestamp: string;
}

export default function EventListenerSample() {
  const { darkMode } = useAppStore();
  const [heartbeat, setHeartbeat] = useState<HeartbeatEvent | null>(null);
  const [counterEvent, setCounterEvent] = useState<CounterEvent | null>(null);
  const [counterValue, setCounterValue] = useState(0);
  const [listening, setListening] = useState(false);

  // Listen to heartbeat and counter events
  useEffect(() => {
    if (!window.dioxusBridge?.IPCBridge) {
      console.warn('IPCBridge not available yet');
      return;
    }

    console.log('[EventListenerSample] Setting up event listeners');

    // Subscribe to heartbeat events
    const heartbeatSubscription = window.dioxusBridge.IPCBridge.on('rust:heartbeat').subscribe({
      next: (data: HeartbeatEvent) => {
        console.log('[EventListenerSample] Heartbeat received:', data);
        setHeartbeat(data);
        setListening(true);
      },
      error: (err) => console.error('[EventListenerSample] Heartbeat error:', err)
    });

    // Subscribe to counter update events
    const counterSubscription = window.dioxusBridge.IPCBridge.on('rust:counter:update').subscribe({
      next: (data: CounterEvent) => {
        console.log('[EventListenerSample] Counter update received:', data);
        setCounterEvent(data);
        setCounterValue(data.count);
      },
      error: (err) => console.error('[EventListenerSample] Counter error:', err)
    });

    // Cleanup subscriptions on unmount
    return () => {
      console.log('[EventListenerSample] Cleaning up event listeners');
      heartbeatSubscription.unsubscribe();
      counterSubscription.unsubscribe();
    };
  }, []);

  const incrementCounter = async () => {
    console.log('[EventListenerSample] Incrementing counter...');
    try {
      const response = await window.dioxusBridge!.fetch('ipc://counter/increment', {
        method: 'POST'
      });

      console.log('[EventListenerSample] Increment response:', response);

      if (response.status === 200) {
        // Counter update will come via event listener
        console.log('[EventListenerSample] Counter incremented:', response.body);
      } else {
        console.warn('[EventListenerSample] Unexpected status:', response.status);
      }
    } catch (err) {
      console.error('[EventListenerSample] Failed to increment counter:', err);
    }
  };

  const getCounterValue = async () => {
    console.log('[EventListenerSample] Getting counter value...');
    try {
      const response = await window.dioxusBridge!.fetch('ipc://counter/value', {
        method: 'GET'
      });

      console.log('[EventListenerSample] Get counter response:', response);

      if (response.status === 200) {
        console.log('[EventListenerSample] Setting counter value to:', response.body.count);
        setCounterValue(response.body.count);
      } else {
        console.warn('[EventListenerSample] Unexpected status:', response.status);
      }
    } catch (err) {
      console.error('[EventListenerSample] Failed to get counter:', err);
    }
  };

  return (
    <section className={`p-6 rounded-lg ${darkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
      <h2 className={`text-2xl font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
        3. Event Listener (Signal/Channel)
      </h2>
      <p className={`mb-4 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
        Listen to events emitted from Rust via channels (Rust → JS push communication)
      </p>

      {/* Heartbeat Listener */}
      <div className="mb-6">
        <h3 className={`text-lg font-semibold mb-3 ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
          Heartbeat Channel
        </h3>
        <div className={`flex items-center gap-3 mb-3`}>
          <div className={`w-3 h-3 rounded-full ${listening ? 'bg-green-500 animate-pulse' : 'bg-gray-500'}`} />
          <span className={darkMode ? 'text-gray-300' : 'text-gray-700'}>
            {listening ? 'Listening to rust:heartbeat events (every 2s)' : 'Waiting for events...'}
          </span>
        </div>

        {heartbeat && (
          <div className={`p-4 rounded-lg ${darkMode ? 'bg-blue-900/30 border-blue-700' : 'bg-blue-50 border-blue-200'} border`}>
            <div className={`space-y-2 ${darkMode ? 'text-blue-200' : 'text-blue-800'}`}>
              <p className="font-mono text-lg font-bold">{heartbeat.message}</p>
              <p className="text-sm">Count: {heartbeat.count}</p>
              <p className="text-sm">Timestamp: {new Date(heartbeat.timestamp).toLocaleTimeString()}</p>
            </div>
          </div>
        )}
      </div>

      {/* Counter with Event Updates */}
      <div>
        <h3 className={`text-lg font-semibold mb-3 ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
          Counter Channel (Request + Event Update)
        </h3>
        <p className={`text-sm mb-3 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
          Increment sends request to Rust, Rust responds AND emits event to all listeners
        </p>

        <div className="flex items-center gap-4 mb-4">
          <button
            onClick={incrementCounter}
            className={`px-6 py-3 rounded-lg font-medium transition-colors ${
              darkMode
                ? 'bg-orange-600 hover:bg-orange-700 text-white'
                : 'bg-orange-500 hover:bg-orange-600 text-white'
            }`}
          >
            Increment Counter
          </button>
          <button
            onClick={getCounterValue}
            className={`px-6 py-3 rounded-lg font-medium transition-colors ${
              darkMode
                ? 'bg-gray-600 hover:bg-gray-700 text-white'
                : 'bg-gray-500 hover:bg-gray-600 text-white'
            }`}
          >
            Get Current Value
          </button>
          <div className={`px-6 py-3 rounded-lg font-mono text-2xl ${darkMode ? 'bg-gray-900 text-orange-400' : 'bg-white text-orange-600'}`}>
            {counterValue}
          </div>
        </div>

        {counterEvent && (
          <div className={`p-4 rounded-lg ${darkMode ? 'bg-orange-900/30 border-orange-700' : 'bg-orange-50 border-orange-200'} border`}>
            <p className={`text-sm ${darkMode ? 'text-orange-200' : 'text-orange-800'}`}>
              Last update via event channel:
            </p>
            <div className={`mt-2 space-y-1 text-sm ${darkMode ? 'text-orange-300' : 'text-orange-700'}`}>
              <p>Count: <span className="font-bold">{counterEvent.count}</span></p>
              <p>Timestamp: {new Date(counterEvent.timestamp).toLocaleTimeString()}</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
