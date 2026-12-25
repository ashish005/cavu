import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { OfflineQueueService } from './offline-queue.service';
import { OfflineOperation } from './offline-operation';
import { OfflineStatusService } from './offline-status.service';

@Injectable({ providedIn: 'root' })
export class OfflineSyncService {
  private readonly endpoint = '/api/edu/offline/sync';
  private running = false;

  constructor(
    private readonly queue: OfflineQueueService,
    private readonly status: OfflineStatusService,
    private readonly http: HttpClient
  ) {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => void this.sync());
    }
  }

  async sync(): Promise<void> {
    if (this.running || !this.status.isOnline()) return;
    this.running = true;
    this.status.isSyncing.set(true);
    try {
      const ops = await this.queue.pending();
      for (const op of ops) {
        try {
          await this.http.post(this.endpoint, op, { headers: { 'Idempotency-Key': op.idempotencyKey } }).toPromise();
          await this.queue.remove(op.id);
        } catch {
          const updated: OfflineOperation = { ...op, attempts: op.attempts + 1 };
          await this.queue.update(updated);
          break;
        }
      }
      await this.status.refresh();
      this.status.lastSyncedAt.set(new Date());
    } finally {
      this.running = false;
      this.status.isSyncing.set(false);
    }
  }
}