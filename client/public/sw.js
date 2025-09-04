const CACHE_NAME = 'sahaay-loan-v1';
const STATIC_CACHE = 'sahaay-static-v1';
const DYNAMIC_CACHE = 'sahaay-dynamic-v1';

// Files to cache for offline functionality
const STATIC_FILES = [
  '/',
  '/static/js/bundle.js',
  '/static/css/main.css',
  '/manifest.json',
  '/icon-192x192.png',
  '/icon-512x512.png',
  // Add other critical assets
];

// API endpoints that should work offline
const API_CACHE_URLS = [
  '/api/users',
  '/api/loan-applications',
  '/api/documents',
  '/api/voice/process'
];

// Install event - cache static assets
self.addEventListener('install', (event) => {
  console.log('[SW] Installing...');
  
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then(cache => {
        console.log('[SW] Caching static files');
        return cache.addAll(STATIC_FILES);
      })
      .then(() => {
        console.log('[SW] Installation complete');
        return self.skipWaiting();
      })
      .catch(error => {
        console.error('[SW] Installation failed:', error);
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating...');
  
  event.waitUntil(
    caches.keys()
      .then(cacheNames => {
        return Promise.all(
          cacheNames
            .filter(cacheName => 
              cacheName !== STATIC_CACHE && 
              cacheName !== DYNAMIC_CACHE &&
              cacheName !== CACHE_NAME
            )
            .map(cacheName => {
              console.log('[SW] Deleting old cache:', cacheName);
              return caches.delete(cacheName);
            })
        );
      })
      .then(() => {
        console.log('[SW] Activation complete');
        return self.clients.claim();
      })
  );
});

// Fetch event - serve cached content when offline
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Handle API requests
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(handleApiRequest(request));
    return;
  }

  // Handle navigation requests
  if (request.mode === 'navigate') {
    event.respondWith(handleNavigationRequest(request));
    return;
  }

  // Handle other requests (assets, etc.)
  event.respondWith(handleResourceRequest(request));
});

// Handle API requests with cache-first strategy for offline support
async function handleApiRequest(request) {
  const url = new URL(request.url);
  
  try {
    // Try network first for fresh data
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      // Cache successful responses
      const cache = await caches.open(DYNAMIC_CACHE);
      await cache.put(request, networkResponse.clone());
      return networkResponse;
    }
    
    throw new Error('Network response not ok');
  } catch (error) {
    console.log('[SW] Network failed, trying cache for:', url.pathname);
    
    // Fall back to cache
    const cache = await caches.open(DYNAMIC_CACHE);
    const cachedResponse = await cache.match(request);
    
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Return offline response for specific endpoints
    if (url.pathname === '/api/voice/process') {
      return new Response(JSON.stringify({
        response: 'मैं अभी ऑफलाइन हूं। ऑनलाइन आने पर फिर कोशिश करें।',
        action: null,
        language: 'hi'
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Return error response
    return new Response(JSON.stringify({
      message: 'ऑफलाइन - डेटा अनुपलब्ध'
    }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// Handle navigation requests (pages)
async function handleNavigationRequest(request) {
  try {
    // Try network first
    const networkResponse = await fetch(request);
    return networkResponse;
  } catch (error) {
    // Fall back to cached index.html for SPA routing
    const cache = await caches.open(STATIC_CACHE);
    const cachedResponse = await cache.match('/');
    return cachedResponse || new Response('Offline - Please check your connection', {
      status: 503,
      headers: { 'Content-Type': 'text/html' }
    });
  }
}

// Handle resource requests (CSS, JS, images)
async function handleResourceRequest(request) {
  try {
    // Try cache first for resources
    const cache = await caches.open(STATIC_CACHE);
    const cachedResponse = await cache.match(request);
    
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // If not in cache, try network
    const networkResponse = await fetch(request);
    
    // Cache successful responses
    if (networkResponse.ok) {
      const dynamicCache = await caches.open(DYNAMIC_CACHE);
      await dynamicCache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    // Return fallback for images
    if (request.destination === 'image') {
      return new Response(
        '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect width="200" height="200" fill="#f0f0f0"/><text x="100" y="100" text-anchor="middle" fill="#666">Image Offline</text></svg>',
        {
          headers: { 'Content-Type': 'image/svg+xml' }
        }
      );
    }
    
    return new Response('Resource not available offline', { status: 503 });
  }
}

// Background sync for offline submissions
self.addEventListener('sync', (event) => {
  console.log('[SW] Background sync triggered:', event.tag);
  
  if (event.tag === 'loan-application-sync') {
    event.waitUntil(syncLoanApplications());
  } else if (event.tag === 'document-upload-sync') {
    event.waitUntil(syncDocumentUploads());
  }
});

// Sync offline loan applications
async function syncLoanApplications() {
  try {
    console.log('[SW] Syncing loan applications...');
    
    // Get pending applications from IndexedDB
    const pendingApplications = await getFromIndexedDB('pendingApplications');
    
    for (const application of pendingApplications) {
      try {
        const response = await fetch('/api/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'loan_application',
            data: application
          })
        });
        
        if (response.ok) {
          await removeFromIndexedDB('pendingApplications', application.id);
          console.log('[SW] Synced application:', application.id);
        }
      } catch (error) {
        console.error('[SW] Failed to sync application:', application.id, error);
      }
    }
  } catch (error) {
    console.error('[SW] Sync failed:', error);
  }
}

// Sync offline document uploads
async function syncDocumentUploads() {
  try {
    console.log('[SW] Syncing document uploads...');
    
    const pendingUploads = await getFromIndexedDB('pendingUploads');
    
    for (const upload of pendingUploads) {
      try {
        const formData = new FormData();
        formData.append('document', upload.file);
        formData.append('applicationId', upload.applicationId);
        formData.append('type', upload.type);
        
        const response = await fetch('/api/documents/upload', {
          method: 'POST',
          body: formData
        });
        
        if (response.ok) {
          await removeFromIndexedDB('pendingUploads', upload.id);
          console.log('[SW] Synced document:', upload.id);
        }
      } catch (error) {
        console.error('[SW] Failed to sync document:', upload.id, error);
      }
    }
  } catch (error) {
    console.error('[SW] Document sync failed:', error);
  }
}

// Push notifications for loan updates
self.addEventListener('push', (event) => {
  console.log('[SW] Push notification received');
  
  let data = { title: 'SahaayLoan', body: 'आपके लोन की अपडेट है' };
  
  if (event.data) {
    try {
      data = event.data.json();
    } catch (error) {
      data.body = event.data.text();
    }
  }
  
  const options = {
    body: data.body,
    icon: '/icon-192x192.png',
    badge: '/icon-192x192.png',
    vibrate: [200, 100, 200],
    data: {
      url: data.url || '/',
      timestamp: Date.now()
    },
    actions: [
      {
        action: 'view',
        title: 'देखें',
        icon: '/icon-192x192.png'
      },
      {
        action: 'close',
        title: 'बंद करें'
      }
    ],
    requireInteraction: true,
    silent: false
  };
  
  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  console.log('[SW] Notification clicked:', event.action);
  
  event.notification.close();
  
  if (event.action === 'view') {
    const url = event.notification.data?.url || '/';
    event.waitUntil(
      clients.openWindow(url)
    );
  }
});

// Utility functions for IndexedDB operations
async function getFromIndexedDB(storeName) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('SahaayLoanDB', 1);
    
    request.onerror = () => reject(request.error);
    
    request.onsuccess = () => {
      const db = request.result;
      const transaction = db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const getAllRequest = store.getAll();
      
      getAllRequest.onsuccess = () => resolve(getAllRequest.result || []);
      getAllRequest.onerror = () => reject(getAllRequest.error);
    };
  });
}

async function removeFromIndexedDB(storeName, id) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('SahaayLoanDB', 1);
    
    request.onerror = () => reject(request.error);
    
    request.onsuccess = () => {
      const db = request.result;
      const transaction = db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const deleteRequest = store.delete(id);
      
      deleteRequest.onsuccess = () => resolve();
      deleteRequest.onerror = () => reject(deleteRequest.error);
    };
  });
}

// Periodic sync for background updates (if supported)
self.addEventListener('periodicsync', (event) => {
  console.log('[SW] Periodic sync triggered:', event.tag);
  
  if (event.tag === 'loan-status-update') {
    event.waitUntil(checkLoanStatusUpdates());
  }
});

async function checkLoanStatusUpdates() {
  try {
    // Check for loan status updates
    const response = await fetch('/api/loans/user/user-1');
    if (response.ok) {
      const loans = await response.json();
      // Process loan updates and show notifications if needed
      console.log('[SW] Loan status checked');
    }
  } catch (error) {
    console.error('[SW] Failed to check loan status:', error);
  }
}

console.log('[SW] Service Worker loaded');
