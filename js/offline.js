// ============================================
// Offline-First Support
// ============================================

class OfflineManager {
    constructor() {
        this.dbName = 'healthcare_db';
        this.dbVersion = 1;
        this.db = null;
        this.init();
    }

    async init() {
        await this.initIndexedDB();
        await this.syncOfflineQueue();
    }

    async initIndexedDB() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.dbVersion);

            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                this.db = request.result;
                resolve();
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;

                // Healthcare points store
                if (!db.objectStoreNames.contains('healthcare_points')) {
                    const store = db.createObjectStore('healthcare_points', { keyPath: 'id' });
                    store.createIndex('district', 'district', { unique: false });
                    store.createIndex('facility_type', 'facility_type', { unique: false });
                }

                // Symptoms store
                if (!db.objectStoreNames.contains('symptoms')) {
                    const store = db.createObjectStore('symptoms', { keyPath: 'id' });
                    store.createIndex('category', 'category', { unique: false });
                }

                // Mood entries store
                if (!db.objectStoreNames.contains('mood_entries')) {
                    db.createObjectStore('mood_entries', { keyPath: 'id', autoIncrement: true });
                }

                // Offline queue store
                if (!db.objectStoreNames.contains('offline_queue')) {
                    db.createObjectStore('offline_queue', { keyPath: 'id', autoIncrement: true });
                }
            };
        });
    }

    // Sync offline queue when back online
    async syncOfflineQueue() {
        window.addEventListener('online', async () => {
            console.log('Back online, syncing...');
            await this.processOfflineQueue();
        });

        window.addEventListener('offline', () => {
            console.log('Gone offline');
        });
    }

    async processOfflineQueue() {
        if (!this.db) return;

        const transaction = this.db.transaction(['offline_queue'], 'readwrite');
        const store = transaction.objectStore('offline_queue');

        const request = store.getAll();
        request.onsuccess = async () => {
            const items = request.result;
            
            for (const item of items) {
                try {
                    await this.syncItem(item);
                    // Remove synced item
                    store.delete(item.id);
                } catch (error) {
                    console.error('Failed to sync item:', error);
                }
            }
        };
    }

    async syncItem(item) {
        // Route to appropriate API based on type
        switch (item.type) {
            case 'mood':
                await window.api.submitMood(item.data.mood_level, item.data.notes);
                break;
            case 'help_request':
                await window.api.submitHelpRequest(item.data);
                break;
            default:
                console.warn('Unknown sync type:', item.type);
        }
    }

    // Cache healthcare points offline
    async cacheHealthcarePoints(points) {
        if (!this.db) return;

        const transaction = this.db.transaction(['healthcare_points'], 'readwrite');
        const store = transaction.objectStore('healthcare_points');

        for (const point of points) {
            store.put(point);
        }
    }

    // Get cached healthcare points
    async getCachedHealthcarePoints(district = null) {
        if (!this.db) return [];

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['healthcare_points'], 'readonly');
            const store = transaction.objectStore('healthcare_points');

            let request;
            if (district) {
                const index = store.index('district');
                request = index.getAll(district);
            } else {
                request = store.getAll();
            }

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    // Queue offline action
    async queueOfflineAction(type, data) {
        if (!this.db) {
            // Fallback to localStorage
            this.queueOfflineActionLocalStorage(type, data);
            return;
        }

        const transaction = this.db.transaction(['offline_queue'], 'readwrite');
        const store = transaction.objectStore('offline_queue');

        store.add({
            type,
            data,
            timestamp: Date.now()
        });
    }

    queueOfflineActionLocalStorage(type, data) {
        const queue = JSON.parse(localStorage.getItem('offline_queue') || '[]');
        queue.push({ type, data, timestamp: Date.now() });
        localStorage.setItem('offline_queue', JSON.stringify(queue));
    }
}

// Initialize offline manager
document.addEventListener('DOMContentLoaded', () => {
    window.offlineManager = new OfflineManager();
});

