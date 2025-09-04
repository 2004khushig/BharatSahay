export interface SyncData {
  id: string;
  type: 'loan_application' | 'document' | 'user_update';
  data: any;
  timestamp: number;
  synced: boolean;
}

class PWAUtils {
  private dbName = 'SahaayLoanDB';
  private dbVersion = 1;
  private db: IDBDatabase | null = null;

  async initDB(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onerror = () => {
        reject(new Error('Failed to open IndexedDB'));
      };

      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = () => {
        const db = request.result;

        // Create stores for offline data
        if (!db.objectStoreNames.contains('syncQueue')) {
          const syncStore = db.createObjectStore('syncQueue', { keyPath: 'id' });
          syncStore.createIndex('type', 'type', { unique: false });
          syncStore.createIndex('timestamp', 'timestamp', { unique: false });
        }

        if (!db.objectStoreNames.contains('applications')) {
          const appStore = db.createObjectStore('applications', { keyPath: 'id' });
          appStore.createIndex('userId', 'userId', { unique: false });
        }

        if (!db.objectStoreNames.contains('documents')) {
          const docStore = db.createObjectStore('documents', { keyPath: 'id' });
          docStore.createIndex('applicationId', 'applicationId', { unique: false });
        }

        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' });
        }
      };
    });
  }

  async addToSyncQueue(data: Omit<SyncData, 'id' | 'timestamp' | 'synced'>): Promise<void> {
    if (!this.db) await this.initDB();

    const syncData: SyncData = {
      id: `${data.type}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      synced: false,
      ...data
    };

    const transaction = this.db!.transaction(['syncQueue'], 'readwrite');
    const store = transaction.objectStore('syncQueue');
    await store.add(syncData);
  }

  async getSyncQueue(): Promise<SyncData[]> {
    if (!this.db) await this.initDB();

    const transaction = this.db!.transaction(['syncQueue'], 'readonly');
    const store = transaction.objectStore('syncQueue');
    
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async markAsSynced(id: string): Promise<void> {
    if (!this.db) await this.initDB();

    const transaction = this.db!.transaction(['syncQueue'], 'readwrite');
    const store = transaction.objectStore('syncQueue');
    
    const getRequest = store.get(id);
    getRequest.onsuccess = () => {
      const data = getRequest.result;
      if (data) {
        data.synced = true;
        store.put(data);
      }
    };
  }

  async clearSyncedItems(): Promise<void> {
    if (!this.db) await this.initDB();

    const transaction = this.db!.transaction(['syncQueue'], 'readwrite');
    const store = transaction.objectStore('syncQueue');
    
    const request = store.getAll();
    request.onsuccess = () => {
      const items = request.result;
      items.forEach(item => {
        if (item.synced) {
          store.delete(item.id);
        }
      });
    };
  }

  async saveOfflineData(storeName: string, data: any): Promise<void> {
    if (!this.db) await this.initDB();

    const transaction = this.db!.transaction([storeName], 'readwrite');
    const store = transaction.objectStore(storeName);
    await store.put(data);
  }

  async getOfflineData(storeName: string, key?: string): Promise<any> {
    if (!this.db) await this.initDB();

    const transaction = this.db!.transaction([storeName], 'readonly');
    const store = transaction.objectStore(storeName);
    
    return new Promise((resolve, reject) => {
      const request = key ? store.get(key) : store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async syncPendingData(): Promise<void> {
    const pendingItems = await this.getSyncQueue();
    const unsynced = pendingItems.filter(item => !item.synced);

    for (const item of unsynced) {
      try {
        const response = await fetch('/api/sync', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            type: item.type,
            data: item.data
          })
        });

        if (response.ok) {
          await this.markAsSynced(item.id);
        }
      } catch (error) {
        console.error('Sync failed for item:', item.id, error);
      }
    }

    await this.clearSyncedItems();
  }

  isOnline(): boolean {
    return navigator.onLine;
  }

  async handleOfflineSubmission(type: string, data: any): Promise<void> {
    // Save to local storage for offline access
    await this.saveOfflineData('applications', data);
    
    // Add to sync queue
    await this.addToSyncQueue({ type: type as any, data });

    // Show offline notification
    if ('serviceWorker' in navigator && 'Notification' in window) {
      navigator.serviceWorker.ready.then(registration => {
        registration.showNotification('डेटा सेव हो गया', {
          body: 'आपका डेटा ऑफलाइन सेव हो गया है। ऑनलाइन आने पर सिंक हो जाएगा।',
          icon: '/icon-192x192.png',
          badge: '/icon-192x192.png'
        });
      });
    }
  }

  async enableNotifications(): Promise<boolean> {
    if (!('Notification' in window)) {
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }

    return false;
  }

  async showNotification(title: string, options?: NotificationOptions): Promise<void> {
    if ('serviceWorker' in navigator && 'Notification' in window) {
      const registration = await navigator.serviceWorker.ready;
      await registration.showNotification(title, {
        icon: '/icon-192x192.png',
        badge: '/icon-192x192.png',
        ...options
      });
    }
  }

  // Voice synthesis in different languages
  async speak(text: string, language: string = 'hi-IN'): Promise<void> {
    if ('speechSynthesis' in window) {
      return new Promise((resolve) => {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = language;
        utterance.rate = 0.8; // Slower for better comprehension
        utterance.onend = () => resolve();
        speechSynthesis.speak(utterance);
      });
    }
  }

  // Get device capabilities
  getDeviceCapabilities() {
    return {
      camera: 'mediaDevices' in navigator && 'getUserMedia' in navigator.mediaDevices,
      microphone: 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window,
      notifications: 'Notification' in window,
      serviceWorker: 'serviceWorker' in navigator,
      storage: 'localStorage' in window,
      indexedDB: 'indexedDB' in window,
      online: navigator.onLine
    };
  }

  // Cache management
  async clearCache(): Promise<void> {
    if ('caches' in window) {
      const cacheNames = await caches.keys();
      await Promise.all(
        cacheNames.map(cacheName => caches.delete(cacheName))
      );
    }
  }

  // Install prompt for PWA
  async showInstallPrompt(): Promise<boolean> {
    // This will be handled by the beforeinstallprompt event
    // Return true if installation is possible
    return 'serviceWorker' in navigator;
  }
}

export const pwaUtils = new PWAUtils();

// Initialize PWA utilities when module loads
pwaUtils.initDB().catch(console.error);

// Setup online/offline event listeners
window.addEventListener('online', () => {
  pwaUtils.syncPendingData().catch(console.error);
});

window.addEventListener('offline', () => {
  console.log('App is offline - data will be synced when connection is restored');
});
