import { Injectable } from '@angular/core';
import { OfflineOperation } from './offline-operation';

const DB_NAME = 'edu-offline';
const DB_VERSION = 2;
const STORE = 'operations';
const FALLBACK_KEY = 'edu-offline-queue';
const MAX_QUEUE = 500;

@Injectable({ providedIn: 'root' })
export class OfflineQueueService {
  private dbPromise: Promise<IDBDatabase> | null = null;
  private readonly fallback = !('indexedDB' in globalThis);

  private open(): Promise<IDBDatabase> {
    if (this.fallback) return Promise.reject(new Error('indexeddb-unavailable'));
    if (this.dbPromise) return this.dbPromise;
    this.dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(STORE)) {
          const store = request.result.createObjectStore(STORE, { keyPath: 'id' });
          store.createIndex('idempotencyKey', 'idempotencyKey', { unique: true });
        } else {
          const store = request.transaction!.objectStore(STORE);
          if (!store.indexNames.contains('idempotencyKey')) store.createIndex('idempotencyKey', 'idempotencyKey', { unique: true });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => { this.dbPromise = null; reject(request.error); };
      request.onblocked = () => { this.dbPromise = null; reject(new Error('indexeddb-blocked')); };
    });
    return this.dbPromise;
  }

  async enqueue(operation: OfflineOperation): Promise<void> {
    if (this.fallback) {
      const rows = this.readFallback();
      if (rows.some((r) => r.idempotencyKey === operation.idempotencyKey)) return;
      if (rows.length >= MAX_QUEUE) throw new Error('offline-queue-full');
      rows.push(operation);
      this.writeFallback(rows);
      return;
    }
    const db = await this.open();
    const existing = await new Promise<boolean>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readonly');
      const idx = tx.objectStore(STORE).index('idempotencyKey');
      const req = idx.get(operation.idempotencyKey);
      req.onsuccess = () => resolve(!!req.result);
      req.onerror = () => reject(req.error);
    });
    if (existing) return;
    const count = await new Promise<number>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readonly');
      const req = tx.objectStore(STORE).count();
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    if (count >= MAX_QUEUE) throw new Error('offline-queue-full');
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(STORE, 'readwrite');
      transaction.objectStore(STORE).put(operation);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  }

  async update(operation: OfflineOperation): Promise<void> {
    return this.enqueue(operation);
  }

  async pending(): Promise<OfflineOperation[]> {
    if (this.fallback) {
      return this.readFallback().slice().sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    }
    const db = await this.open();
    const rows = await new Promise<OfflineOperation[]>((resolve, reject) => {
      const transaction = db.transaction(STORE, 'readonly');
      const request = transaction.objectStore(STORE).getAll();
      request.onsuccess = () => resolve((request.result as OfflineOperation[]) ?? []);
      request.onerror = () => reject(request.error);
    });
    return rows.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  async remove(id: string): Promise<void> {
    if (this.fallback) {
      this.writeFallback(this.readFallback().filter((operation) => operation.id !== id));
      return;
    }
    const db = await this.open();
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(STORE, 'readwrite');
      transaction.objectStore(STORE).delete(id);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  }

  async clear(): Promise<void> {
    if (this.fallback) {
      this.writeFallback([]);
      return;
    }
    const db = await this.open();
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(STORE, 'readwrite');
      transaction.objectStore(STORE).clear();
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  }

  async count(): Promise<number> {
    if (this.fallback) return this.readFallback().length;
    try {
      const db = await this.open();
      return await new Promise<number>((resolve, reject) => {
        const transaction = db.transaction(STORE, 'readonly');
        const request = transaction.objectStore(STORE).count();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    } catch {
      return 0;
    }
  }

  private readFallback(): OfflineOperation[] {
    try {
      const raw = localStorage.getItem(FALLBACK_KEY);
      return raw ? (JSON.parse(raw) as OfflineOperation[]) : [];
    } catch {
      return [];
    }
  }

  private writeFallback(rows: OfflineOperation[]): void {
    try {
      localStorage.setItem(FALLBACK_KEY, JSON.stringify(rows));
    } catch {
      // Ignore storage errors in the offline fallback path.
    }
  }
}