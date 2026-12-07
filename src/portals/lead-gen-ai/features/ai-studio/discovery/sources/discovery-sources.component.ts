import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface DiscoverySource { 
  key: string; 
  label: string; 
  category: string; 
  scope: string; 
  latency: string; 
  volume: string;
  icon?: string;
  description?: string;
}

/** Permitted sources catalogue — arm/disarm checklist. */
@Component({
  selector: 'app-discovery-sources',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <section class="discovery-sources">
    <div class="sources-header">
      <div class="sources-title">
        <i class="fa fa-plug"></i>
        <h3>Discovery Sources</h3>
      </div>
      <div class="sources-count">
        <span class="count-badge">{{ selected.size }}/{{ sources.length }}</span>
        <span class="count-label">armed</span>
      </div>
    </div>

    <div class="sources-grid">
      <div 
        class="source-card" 
        *ngFor="let s of sources" 
        [class.armed]="selected.has(s.key)"
        (click)="toggleSource(s.key)">
        
        <div class="source-header">
          <div class="source-icon" [class.armed]="selected.has(s.key)">
            <i class="fa" [class.fa-check]="selected.has(s.key)" [class.fa-plug]="!selected.has(s.key)"></i>
          </div>
          <div class="source-info">
            <h4 class="source-name">{{ s.label }}</h4>
            <span class="source-category">{{ s.category }}</span>
          </div>
          <div class="source-status">
            <span class="status-dot" [class.armed]="selected.has(s.key)"></span>
          </div>
        </div>

        <div class="source-details">
          <div class="detail-row">
            <i class="fa fa-shield-alt"></i>
            <span class="detail-text">{{ s.scope }}</span>
          </div>
          <div class="detail-row">
            <i class="fa fa-clock"></i>
            <span class="detail-text">{{ s.latency }} avg latency</span>
          </div>
          <div class="detail-row">
            <i class="fa fa-database"></i>
            <span class="detail-text">{{ s.volume }} indexed</span>
          </div>
        </div>

        <div class="source-footer">
          <button 
            class="arm-btn"
            [class.armed]="selected.has(s.key)"
            (click)="toggleSource(s.key); $event.stopPropagation()">
            <i class="fa" [class.fa-check-circle]="selected.has(s.key)" [class.fa-circle]="!selected.has(s.key)"></i>
            {{ selected.has(s.key) ? 'Armed' : 'Arm Source' }}
          </button>
        </div>
      </div>
    </div>

    <div class="sources-footer" *ngIf="selected.size === 0">
      <div class="empty-state">
        <i class="fa fa-exclamation-circle"></i>
        <p>No sources armed. Select at least one source to enable discovery.</p>
      </div>
    </div>
  </section>
  `,
  styles: [`
    .discovery-sources {
      background: var(--st-card, #fff);
      border-radius: 12px;
      border: 1px solid var(--st-border, #e2e8f0);
      padding: 24px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    }

    .sources-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      padding-bottom: 16px;
      border-bottom: 1px solid var(--st-border, #e2e8f0);
    }

    .sources-title {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .sources-title i {
      font-size: 20px;
      color: var(--st-primary, #3b82f6);
    }

    .sources-title h3 {
      font-size: 18px;
      font-weight: 600;
      color: var(--st-text, #1e293b);
      margin: 0;
    }

    .sources-count {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .count-badge {
      background: var(--st-primary, #3b82f6);
      color: white;
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 13px;
      font-weight: 600;
    }

    .count-label {
      font-size: 13px;
      color: var(--st-muted, #64748b);
    }

    .sources-grid {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .source-card {
      background: var(--st-surface, #f8fafc);
      border: 1px solid var(--st-border, #e2e8f0);
      border-radius: 10px;
      padding: 16px;
      cursor: pointer;
      transition: all 0.3s ease;
      position: relative;
      overflow: hidden;
    }

    .source-card:hover {
      border-color: var(--st-primary, #3b82f6);
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.1);
      transform: translateY(-1px);
    }

    .source-card.armed {
      border-color: #10b981;
      background: linear-gradient(135deg, #f0fdf4 0%, #f8fafc 100%);
    }

    .source-card.armed::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: linear-gradient(90deg, #10b981, #34d399);
    }

    .source-header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 12px;
    }

    .source-icon {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      background: var(--st-border, #e2e8f0);
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--st-muted, #64748b);
      font-size: 16px;
      transition: all 0.3s ease;
    }

    .source-icon.armed {
      background: #10b981;
      color: white;
    }

    .source-info {
      flex: 1;
    }

    .source-name {
      font-size: 14px;
      font-weight: 600;
      color: var(--st-text, #1e293b);
      margin: 0 0 2px 0;
    }

    .source-category {
      font-size: 12px;
      color: var(--st-muted, #64748b);
      font-weight: 500;
    }

    .source-status {
      display: flex;
      align-items: center;
    }

    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--st-border, #e2e8f0);
      transition: all 0.3s ease;
    }

    .status-dot.armed {
      background: #10b981;
      box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.2);
    }

    .source-details {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin-bottom: 12px;
    }

    .detail-row {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      color: var(--st-muted, #64748b);
    }

    .detail-row i {
      font-size: 11px;
      width: 14px;
      text-align: center;
    }

    .detail-text {
      flex: 1;
    }

    .source-footer {
      display: flex;
      justify-content: flex-end;
    }

    .arm-btn {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      border-radius: 6px;
      border: 1px solid var(--st-border, #e2e8f0);
      background: var(--st-card, #fff);
      color: var(--st-muted, #64748b);
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .arm-btn:hover {
      border-color: var(--st-primary, #3b82f6);
      color: var(--st-primary, #3b82f6);
    }

    .arm-btn.armed {
      background: #10b981;
      border-color: #10b981;
      color: white;
    }

    .arm-btn.armed:hover {
      background: #059669;
      border-color: #059669;
    }

    .sources-footer {
      margin-top: 20px;
      padding-top: 20px;
      border-top: 1px solid var(--st-border, #e2e8f0);
    }

    .empty-state {
      text-align: center;
      padding: 20px;
      color: var(--st-muted, #64748b);
    }

    .empty-state i {
      font-size: 24px;
      color: #f59e0b;
      margin-bottom: 8px;
    }

    .empty-state p {
      margin: 0;
      font-size: 13px;
    }

    @media (max-width: 768px) {
      .sources-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
      }
      
      .source-card {
        padding: 12px;
      }
      
      .source-header {
        flex-wrap: wrap;
      }
    }
  `]
})
export class DiscoverySourcesComponent {
  @Input() sources: DiscoverySource[] = []; @Input() selected = new Set<string>();
  @Output() toggle = new EventEmitter<string>();

  toggleSource(key: string) {
    this.toggle.emit(key);
  }
}
