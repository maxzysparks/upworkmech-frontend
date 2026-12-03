/**
 * Service Worker Registration and Management
 * Handles PWA functionality and caching
 */

const isLocalhost = Boolean(
  window.location.hostname === 'localhost' ||
  window.location.hostname === '[::1]' ||
  window.location.hostname.match(
    /^127(?:\.(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)){3}$/
  )
);

interface Config {
  onSuccess?: (registration: ServiceWorkerRegistration) => void;
  onUpdate?: (registration: ServiceWorkerRegistration) => void;
}

export function register(config?: Config) {
  if ('serviceWorker' in navigator) {
    const publicUrl = new URL(process.env.PUBLIC_URL!, window.location.href);
    if (publicUrl.origin !== window.location.origin) {
      return;
    }

    window.addEventListener('load', () => {
      const swUrl = `${process.env.PUBLIC_URL}/sw.js`;

      if (isLocalhost) {
        checkValidServiceWorker(swUrl, config);
        navigator.serviceWorker.ready.then(() => {
          console.log(
            '🔧 This web app is being served cache-first by a service worker.'
          );
        });
      } else {
        registerValidSW(swUrl, config);
      }
    });
  }
}

function registerValidSW(swUrl: string, config?: Config) {
  navigator.serviceWorker
    .register(swUrl)
    .then((registration) => {
      console.log('✅ Service Worker registered successfully');
      
      registration.onupdatefound = () => {
        const installingWorker = registration.installing;
        if (installingWorker == null) {
          return;
        }
        
        installingWorker.onstatechange = () => {
          if (installingWorker.state === 'installed') {
            if (navigator.serviceWorker.controller) {
              console.log('🔄 New content is available; please refresh.');
              if (config && config.onUpdate) {
                config.onUpdate(registration);
              }
            } else {
              console.log('✅ Content is cached for offline use.');
              if (config && config.onSuccess) {
                config.onSuccess(registration);
              }
            }
          }
        };
      };
    })
    .catch((error) => {
      console.error('❌ Service Worker registration failed:', error);
    });
}

function checkValidServiceWorker(swUrl: string, config?: Config) {
  fetch(swUrl, {
    headers: { 'Service-Worker': 'script' },
  })
    .then((response) => {
      const contentType = response.headers.get('content-type');
      if (
        response.status === 404 ||
        (contentType != null && contentType.indexOf('javascript') === -1)
      ) {
        navigator.serviceWorker.ready.then((registration) => {
          registration.unregister().then(() => {
            window.location.reload();
          });
        });
      } else {
        registerValidSW(swUrl, config);
      }
    })
    .catch(() => {
      console.log('🌐 No internet connection found. App is running in offline mode.');
    });
}

export function unregister() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.ready
      .then((registration) => {
        registration.unregister();
        console.log('🗑️ Service Worker unregistered');
      })
      .catch((error) => {
        console.error('❌ Service Worker unregistration failed:', error);
      });
  }
}

// PWA Install Prompt
//
// The install banner is deliberately low-key:
//  - it never shows on a visitor's first visit, only from the 2nd visit onwards
//  - it waits until the visitor has been on the site for a while
//  - it is a small card in the corner, not a full-width bar over the page
//  - "Later" / ✕ hides it for 14 days
const INSTALL_DISMISSED_KEY = 'upworkmech_pwa_dismissed_at';
const INSTALL_VISITS_KEY = 'upworkmech_visit_count';
const INSTALL_SESSION_KEY = 'upworkmech_visit_counted';
const INSTALL_SNOOZE_MS = 14 * 24 * 60 * 60 * 1000; // 14 days
const INSTALL_MIN_VISITS = 2;
const INSTALL_MIN_TIME_ON_SITE_MS = 30 * 1000; // 30 seconds

let deferredPrompt: any = null;
let installListenersAttached = false;
let installTimer: number | undefined;
const pageLoadedAt = Date.now();

function readStorage(storage: Storage, key: string): string | null {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(storage: Storage, key: string, value: string): void {
  try {
    storage.setItem(key, value);
  } catch {
    // Storage can be unavailable (private mode, blocked cookies) - ignore.
  }
}

// Count one visit per browser session.
function countVisit(): number {
  const current = parseInt(readStorage(localStorage, INSTALL_VISITS_KEY) || '0', 10) || 0;
  if (readStorage(sessionStorage, INSTALL_SESSION_KEY)) {
    return current;
  }
  writeStorage(sessionStorage, INSTALL_SESSION_KEY, '1');
  const next = current + 1;
  writeStorage(localStorage, INSTALL_VISITS_KEY, String(next));
  return next;
}

function isInstallSnoozed(): boolean {
  const dismissedAt = parseInt(readStorage(localStorage, INSTALL_DISMISSED_KEY) || '0', 10) || 0;
  return dismissedAt > 0 && Date.now() - dismissedAt < INSTALL_SNOOZE_MS;
}

function snoozeInstallPromotion(): void {
  writeStorage(localStorage, INSTALL_DISMISSED_KEY, String(Date.now()));
  hideInstallPromotion();
}

function scheduleInstallPromotion(): void {
  if (!deferredPrompt || isInstallSnoozed()) {
    return;
  }
  if (document.getElementById('pwa-install-banner')) {
    return;
  }
  if ((parseInt(readStorage(localStorage, INSTALL_VISITS_KEY) || '0', 10) || 0) < INSTALL_MIN_VISITS) {
    return;
  }

  const waitMs = Math.max(0, INSTALL_MIN_TIME_ON_SITE_MS - (Date.now() - pageLoadedAt));
  window.clearTimeout(installTimer);
  installTimer = window.setTimeout(() => {
    // Re-check: the visitor may have dismissed or installed in the meantime.
    if (deferredPrompt && !isInstallSnoozed()) {
      showInstallPromotion();
    }
  }, waitMs);
}

function triggerInstall(): void {
  if (!deferredPrompt) {
    return;
  }
  const promptEvent = deferredPrompt;
  deferredPrompt = null;
  hideInstallPromotion();
  promptEvent.prompt();
  promptEvent.userChoice
    .then((choiceResult: any) => {
      if (choiceResult.outcome === 'accepted') {
        console.log('✅ User accepted the install prompt');
      } else {
        console.log('❌ User dismissed the install prompt');
        writeStorage(localStorage, INSTALL_DISMISSED_KEY, String(Date.now()));
      }
    })
    .catch(() => undefined);
}

export function setupPWAInstall() {
  countVisit();

  if (!installListenersAttached) {
    installListenersAttached = true;

    window.addEventListener('beforeinstallprompt', (e) => {
      // Stop the browser's own mini-infobar; we decide when to ask.
      e.preventDefault();
      deferredPrompt = e;
      scheduleInstallPromotion();
    });

    window.addEventListener('appinstalled', () => {
      console.log('✅ PWA was installed');
      deferredPrompt = null;
      window.clearTimeout(installTimer);
      hideInstallPromotion();
    });
  }

  return {
    showInstallPrompt: triggerInstall
  };
}

function showInstallPromotion() {
  if (document.getElementById('pwa-install-banner')) {
    return;
  }

  const banner = document.createElement('div');
  banner.id = 'pwa-install-banner';
  banner.setAttribute('role', 'dialog');
  banner.setAttribute('aria-label', 'Install UpworkMech');
  banner.innerHTML = `
    <style>
      #pwa-install-banner {
        position: fixed;
        left: 16px;
        bottom: 16px;
        width: 320px;
        max-width: calc(100vw - 32px);
        box-sizing: border-box;
        background: #ffffff;
        color: #111827;
        border: 1px solid #e5e7eb;
        border-left: 4px solid #16a34a;
        border-radius: 12px;
        padding: 14px 14px 12px;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
        z-index: 9000;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        animation: pwa-banner-in 0.25s ease-out;
      }
      @keyframes pwa-banner-in {
        from { opacity: 0; transform: translateY(12px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @media (prefers-reduced-motion: reduce) {
        #pwa-install-banner { animation: none; }
      }
      /* Keep clear of the floating support-chat button (bottom-right) on phones. */
      @media (max-width: 480px) {
        #pwa-install-banner { left: 16px; right: 16px; width: auto; bottom: 92px; }
      }
      #pwa-install-banner .pwa-title { margin: 0; font-size: 14px; font-weight: 600; padding-right: 24px; }
      #pwa-install-banner .pwa-text { margin: 4px 0 12px; font-size: 13px; color: #4b5563; line-height: 1.4; }
      #pwa-install-banner .pwa-actions { display: flex; gap: 8px; }
      #pwa-install-banner button { font: inherit; font-size: 13px; cursor: pointer; border-radius: 8px; padding: 7px 14px; }
      #pwa-install-banner #pwa-install-btn { background: #16a34a; color: #fff; border: 1px solid #16a34a; font-weight: 600; }
      #pwa-install-banner #pwa-install-btn:hover { background: #15803d; }
      #pwa-install-banner #pwa-dismiss-btn { background: #fff; color: #374151; border: 1px solid #d1d5db; }
      #pwa-install-banner #pwa-dismiss-btn:hover { background: #f3f4f6; }
      #pwa-install-banner #pwa-close-btn {
        position: absolute; top: 6px; right: 6px; width: 28px; height: 28px; padding: 0;
        background: transparent; border: none; color: #6b7280; font-size: 18px; line-height: 1;
      }
      #pwa-install-banner #pwa-close-btn:hover { color: #111827; }
    </style>
    <button id="pwa-close-btn" aria-label="Dismiss install prompt">&times;</button>
    <p class="pwa-title">Install UpworkMech</p>
    <p class="pwa-text">Add it to your home screen for quicker access and offline support.</p>
    <div class="pwa-actions">
      <button id="pwa-install-btn">Install</button>
      <button id="pwa-dismiss-btn">Not now</button>
    </div>
  `;

  document.body.appendChild(banner);

  document.getElementById('pwa-install-btn')?.addEventListener('click', triggerInstall);
  document.getElementById('pwa-dismiss-btn')?.addEventListener('click', snoozeInstallPromotion);
  document.getElementById('pwa-close-btn')?.addEventListener('click', snoozeInstallPromotion);
}

function hideInstallPromotion() {
  window.clearTimeout(installTimer);
  const banner = document.getElementById('pwa-install-banner');
  if (banner) {
    banner.remove();
  }
}

// Background sync utilities
export function registerBackgroundSync(tag: string): Promise<void> {
  return navigator.serviceWorker.ready.then((registration) => {
    // Check if background sync is supported
    if ('sync' in registration) {
      return (registration as any).sync.register(tag);
    } else {
      console.warn('⚠️ Background sync is not supported in this browser');
      return Promise.resolve();
    }
  }).catch((error) => {
    console.error('❌ Background sync registration failed:', error);
  });
}

// Notification utilities
export function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!('Notification' in window)) {
    console.warn('⚠️ This browser does not support notifications');
    return Promise.resolve('denied');
  }

  return Notification.requestPermission();
}

export function showNotification(title: string, options?: NotificationOptions): void {
  if (Notification.permission === 'granted') {
    new Notification(title, {
      icon: '/logo192.png',
      badge: '/logo192.png',
      ...options
    });
  }
}
