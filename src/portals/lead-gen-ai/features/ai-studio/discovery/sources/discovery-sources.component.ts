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
  `})
export class DiscoverySourcesComponent {
  @Input() sources: DiscoverySource[] = []; @Input() selected = new Set<string>();
  @Output() toggle = new EventEmitter<string>();

  toggleSource(key: string) {
    this.toggle.emit(key);
  }
}
