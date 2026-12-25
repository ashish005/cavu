import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OfflineStatusService } from './offline-status.service';

@Component({
  selector: 'offline-banner',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngIf="!status.isOnline() || status.pendingCount() > 0" class="offline-banner">
      <span *ngIf="!status.isOnline()">You are offline.</span>
      <span *ngIf="status.pendingCount() > 0">{{ status.pendingCount() }} pending change(s).</span>
      <span *ngIf="status.isSyncing()">Syncing…</span>
    </div>
  `,
  styles: [`
    .offline-banner {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 9999;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      padding: 8px 16px;
      background-color: #f59e0b;
      color: #1f2937;
      font-size: 14px;
      font-weight: 500;
      text-align: center;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
    }
    .offline-banner span {
      display: inline-block;
    }
    @media (max-width: 640px) {
      .offline-banner {
        font-size: 12px;
        padding: 6px 12px;
        flex-direction: column;
        gap: 4px;
      }
    }
  `]
})
export class OfflineBannerComponent {
  readonly status = inject(OfflineStatusService);
}
