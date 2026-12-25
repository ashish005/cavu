import { Injectable, OnDestroy, signal } from '@angular/core';
import { OfflineQueueService } from './offline-queue.service';

@Injectable({ providedIn: 'root' })
export class OfflineStatusService implements OnDestroy {
  readonly isOnline = signal<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
  readonly pendingCount = signal<number>(0);
  readonly isSyncing = signal<boolean>(false);
  readonly lastSyncedAt = signal<Date | null>(null);

  private readonly handleOnline = () => this.isOnline.set(true);
  private readonly handleOffline = () => this.isOnline.set(false);
  private refreshTimer: ReturnType<typeof setInterval> | undefined;

  constructor(private readonly queue: OfflineQueueService) {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', this.handleOnline);
      window.addEventListener('offline', this.handleOffline);
    }
    void this.refresh();
    this.refreshTimer = setInterval(() => void this.refresh(), 30000);
  }

  async refresh(): Promise<void> {
    try {
      this.pendingCount.set(await this.queue.count());
    } catch {
      this.pendingCount.set(0);
    }
  }

  ngOnDestroy(): void {
    if (typeof window !== 'undefined') {
      window.removeEventListener('online', this.handleOnline);
      window.removeEventListener('offline', this.handleOffline);
    }
    if (this.refreshTimer) clearInterval(this.refreshTimer);
  }
}