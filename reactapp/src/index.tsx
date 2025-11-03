import { createRoot } from 'react-dom/client';
import App from './App';
import styles from './App.processed.css';

// Import global type definitions for window.dioxusBridge and Dioxus APIs
import '@deckyfx/dioxus-react-bridge/global';

/**
 * React Entry Point
 *
 * Bootstraps the React application into the #react-root element
 * provided by the Dioxus host.
 */

// Inject CSS into the document
const styleEl = document.createElement('style');
styleEl.textContent = styles;
document.head.appendChild(styleEl);

const rootElement = document.getElementById('react-root');

if (rootElement) {
  const root = createRoot(rootElement);
  root.render(<App />);
} else {
  console.error('React root element not found!');
}
