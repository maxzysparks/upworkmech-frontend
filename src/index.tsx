import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import * as serviceWorker from './utils/serviceWorker';
import { removeConsoleInProduction } from './utils/removeConsoleInProduction';

// Remove console statements in production
removeConsoleInProduction();

// Get the root element
const container = document.getElementById('root');

if (!container) {
  throw new Error(
    'Root element with id "root" not found. ' +
    'Make sure you have a <div id="root"></div> in your HTML file.'
  );
}

// Create React 18 root
const root = ReactDOM.createRoot(container);

// Render the app
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Hot Module Replacement (HMR) for development
if (process.env.NODE_ENV === 'development' && module.hot) {
  module.hot.accept('./App', () => {
    const NextApp = require('./App').default;
    root.render(
      <React.StrictMode>
        <NextApp />
      </React.StrictMode>
    );
  });
}

// Service Worker Registration
// Register service worker for PWA functionality
serviceWorker.register({
  onSuccess: (registration) => {
    console.log('✅ Service Worker registered successfully:', registration);
  },
  onUpdate: (registration) => {
    console.log('🔄 New content available, please refresh:', registration);
    // You could show a toast notification here
  }
});

// Setup PWA install prompt
serviceWorker.setupPWAInstall();

// Request notification permission
serviceWorker.requestNotificationPermission().then((permission) => {
  console.log('📱 Notification permission:', permission);
});

// Web Vitals monitoring (optional)
// Uncomment if you want to measure performance in your app

/*
import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals';

function sendToAnalytics(metric: any) {
  // Send the metric to your analytics service
  console.log(metric);
}

getCLS(sendToAnalytics);
getFID(sendToAnalytics);
getFCP(sendToAnalytics);
getLCP(sendToAnalytics);
getTTFB(sendToAnalytics);
*/

// Error boundary for unhandled errors
window.addEventListener('error', (event) => {
  console.error('Global error caught:', event.error);
  // You can send this to an error tracking service like Sentry
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
  // You can send this to an error tracking service like Sentry
});

// Log app startup
console.log(
  `%cUpworkMech Frontend Started! 🚗`,
  'color: #2563eb; font-size: 16px; font-weight: bold;'
);

console.log(
  `%cEnvironment: ${process.env.NODE_ENV}`,
  'color: #059669; font-size: 12px;'
);

// Nigerian market specific initialization
if (process.env.NODE_ENV === 'development') {
  console.log(
    `%c🇳🇬 Nigerian Automotive Marketplace - Development Mode`,
    'color: #008751; font-size: 12px; font-weight: bold;'
  );
}

// Type declarations for module hot reloading
declare global {
  interface NodeModule {
    hot?: {
      accept(path?: string, callback?: () => void): void;
    };
  }
}

export {};
