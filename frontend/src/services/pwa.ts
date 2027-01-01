/**
 * Registers the NihonUp app-shell Service Worker for minimal offline reload.
 * Personal API routes (/api/*) are strictly excluded from caching in public/sw.js.
 */
export function registerServiceWorker(swUrl = '/sw.js'): Promise<ServiceWorkerRegistration | null> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return Promise.resolve(null);
  }
  return navigator.serviceWorker.register(swUrl).catch(() => null);
}
