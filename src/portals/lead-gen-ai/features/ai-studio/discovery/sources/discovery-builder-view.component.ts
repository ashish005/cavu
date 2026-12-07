import {Component, OnInit, inject, ViewChild} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { skip } from 'rxjs/operators';
import {AiStudioService, StudioEntity} from '../../ai-studio.service';
import {DiscoveryBuilderComponent} from "../builder/discovery-builder.component";
import {CLASSES, DISCOVERY_SOURCES as SOURCES, GATES} from "../discovery.shared";
import {DiscoverySourcesComponent} from "./discovery-sources.component";
import {ActivatedRoute} from "@angular/router";

/** Discovery → Attributed Output (independent child route). */
@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, DiscoveryBuilderComponent, DiscoverySourcesComponent],
  template: `
  <div class="discovery-studio">
    <!-- Header -->
    <div class="studio-header">
      <div class="header-content">
        <div class="header-left">
          <h2 class="studio-title">Discovery Studio</h2>
          <p class="studio-subtitle">AI-powered multi-source intelligence gathering across registries, job boards & web signals</p>
        </div>
        <div class="header-right">
          <div class="status-badge" [class.active]="selected.size > 0">
            <i class="fa fa-satellite-dish"></i>
            <span>{{ selected.size }} of {{ sources.length }} sources armed</span>
          </div>
          <div class="ai-status" *ngIf="aiAnalyzing">
            <i class="fa fa-magic fa-spin"></i>
            <span>AI analyzing...</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Content -->
    <div class="studio-content">
      <!-- Query Builder -->
      <div class="builder-section">
        <app-discovery-builder
            [presets]="presets" [classes]="classes" [gates]="gates"
            [armedCount]="selected.size" [scanning]="scanning" [hasLastRun]="!!lastRun"
            [selectedSources]="selected"
            (applyPreset)="onPreset($event)" (saveSearch)="savePreset()" (run)="run()" (rerun)="run()"
            (sourceSelected)="onSourceSelected($event)">
        </app-discovery-builder>
      </div>

      <!-- Sources Grid -->
      <div class="sources-section">
        <app-discovery-sources [sources]="sources" [selected]="selected" (toggle)="toggle($event)"></app-discovery-sources>
      </div>

      <!-- Recent Activity -->
      <div class="activity-section" *ngIf="lastRun">
        <div class="activity-card">
          <div class="activity-header">
            <h3><i class="fa fa-history"></i> Last Discovery Run</h3>
            <span class="run-status" [class.success]="lastRun.status === 'completed'" [class.running]="lastRun.status === 'running'">
              {{ lastRun.status | titlecase }}
            </span>
          </div>
          <div class="activity-body">
            <div class="activity-stats">
              <div class="stat-item">
                <span class="stat-value">{{ lastRun.entitiesFound || 0 }}</span>
                <span class="stat-label">Entities Found</span>
              </div>
              <div class="stat-item">
                <span class="stat-value">{{ lastRun.sourcesUsed || 0 }}</span>
                <span class="stat-label">Sources Used</span>
              </div>
              <div class="stat-item">
                <span class="stat-value">{{ lastRun.duration || '0s' }}</span>
                <span class="stat-label">Duration</span>
              </div>
            </div>
            <div class="activity-actions">
              <button class="btn btn-sm btn-outline" (click)="viewResults()">
                <i class="fa fa-eye"></i> View Results
              </button>
              <button class="btn btn-sm btn-outline" (click)="exportResults()">
                <i class="fa fa-download"></i> Export
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Stats -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon"><i class="fa fa-database"></i></div>
          <div class="stat-content">
            <span class="stat-number">{{ totalEntities }}</span>
            <span class="stat-label">Total Entities</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon"><i class="fa fa-bolt"></i></div>
          <div class="stat-content">
            <span class="stat-number">{{ totalRuns }}</span>
            <span class="stat-label">Discovery Runs</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon"><i class="fa fa-target"></i></div>
          <div class="stat-content">
            <span class="stat-number">{{ avgConfidence }}%</span>
            <span class="stat-label">Avg Confidence</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon"><i class="fa fa-clock"></i></div>
          <div class="stat-content">
            <span class="stat-number">{{ lastRunTime }}</span>
            <span class="stat-label">Last Run</span>
          </div>
        </div>
      </div>
    </div>
  </div>
  `,
  styles: [`
    .discovery-studio {
      padding: 24px;
      background: var(--st-bg, #f8fafc);
      min-height: 100vh;
    }

    .studio-header {
      margin-bottom: 24px;
      padding: 20px 24px;
      background: var(--st-card, #fff);
      border-radius: 12px;
      border: 1px solid var(--st-border, #e2e8f0);
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    }

    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .header-left {
      flex: 1;
    }

    .studio-title {
      font-size: 24px;
      font-weight: 700;
      color: var(--st-text, #1e293b);
      margin: 0 0 4px 0;
    }

    .studio-subtitle {
      font-size: 14px;
      color: var(--st-muted, #64748b);
      margin: 0;
    }

    .header-right {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .status-badge {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 16px;
      background: var(--st-surface, #f1f5f9);
      border-radius: 20px;
      font-size: 13px;
      font-weight: 500;
      color: var(--st-muted, #64748b);
      transition: all 0.3s ease;
    }

    .status-badge.active {
      background: #d1fae5;
      color: #065f46;
    }

    .status-badge i {
      font-size: 12px;
    }

    .ai-status {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 16px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 20px;
      font-size: 13px;
      font-weight: 500;
      color: white;
    }

    .studio-content {
      display: grid;
      grid-template-columns: 1fr 380px;
      gap: 24px;
    }

    .builder-section {
      grid-column: 1;
    }

    .sources-section {
      grid-column: 2;
      grid-row: 1 / span 2;
    }

    .activity-section {
      grid-column: 1;
    }

    .activity-card {
      background: var(--st-card, #fff);
      border-radius: 12px;
      border: 1px solid var(--st-border, #e2e8f0);
      padding: 20px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    }

    .activity-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }

    .activity-header h3 {
      font-size: 16px;
      font-weight: 600;
      color: var(--st-text, #1e293b);
      margin: 0;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .run-status {
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
    }

    .run-status.success {
      background: #d1fae5;
      color: #065f46;
    }

    .run-status.running {
      background: #dbeafe;
      color: #1e40af;
    }

    .activity-body {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .activity-stats {
      display: flex;
      gap: 24px;
    }

    .stat-item {
      text-align: center;
    }

    .stat-value {
      display: block;
      font-size: 20px;
      font-weight: 700;
      color: var(--st-text, #1e293b);
    }

    .stat-label {
      font-size: 12px;
      color: var(--st-muted, #64748b);
    }

    .activity-actions {
      display: flex;
      gap: 8px;
    }

    .stats-grid {
      grid-column: 1 / -1;
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
      margin-top: 24px;
    }

    .stat-card {
      background: var(--st-card, #fff);
      border-radius: 12px;
      border: 1px solid var(--st-border, #e2e8f0);
      padding: 20px;
      display: flex;
      align-items: center;
      gap: 16px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
      transition: transform 0.2s ease;
    }

    .stat-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    }

    .stat-icon {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 20px;
    }

    .stat-content {
      display: flex;
      flex-direction: column;
    }

    .stat-number {
      font-size: 24px;
      font-weight: 700;
      color: var(--st-text, #1e293b);
    }

    .stat-label {
      font-size: 13px;
      color: var(--st-muted, #64748b);
    }

    .btn {
      padding: 8px 16px;
      border-radius: 8px;
      border: 1px solid var(--st-border, #e2e8f0);
      background: var(--st-card, #fff);
      color: var(--st-text, #1e293b);
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .btn:hover {
      background: var(--st-surface, #f1f5f9);
      border-color: var(--st-primary, #3b82f6);
    }

    .btn-outline {
      background: transparent;
    }

    .btn-sm {
      padding: 6px 12px;
      font-size: 12px;
    }

    @media (max-width: 1200px) {
      .studio-content {
        grid-template-columns: 1fr;
      }
      
      .sources-section {
        grid-column: 1;
        grid-row: auto;
      }
      
      .stats-grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }

    @media (max-width: 768px) {
      .discovery-studio {
        padding: 16px;
      }
      
      .studio-title {
        font-size: 20px;
      }
      
      .stats-grid {
        grid-template-columns: 1fr;
      }
      
      .activity-body {
        flex-direction: column;
        gap: 16px;
        align-items: flex-start;
      }
    }
  `]
})
export class DiscoverySourceViewComponent implements OnInit {
  studio = inject(AiStudioService); route = inject(ActivatedRoute);
  @ViewChild(DiscoveryBuilderComponent) builder?: DiscoveryBuilderComponent;
  sources = SOURCES; classes = CLASSES; gates = GATES;
  selected = new Set<string>(['registry', 'web', 'job-boards']);
  lastRun?: any;
  scanning = false;
  aiAnalyzing = false;
  presets: any[] = [];
  runs: any[] = []; outputEntities: StudioEntity[] = [];
  runsPage = 1; runsPageSize = 25; runsTotal = 0; runsLoading = false;
  outputPage = 1; outputPageSize = 25; outputTotal = 0; outputLoading = false;

  // Stats
  totalEntities = 0;
  totalRuns = 0;
  avgConfidence = 0;
  lastRunTime = 'Never';

  ngOnInit() {
    this.studio.workspace$.subscribe(w => {
      if (!w?.key) return;
      this.studio.listPresets(w.key).subscribe(p => this.presets = p);
    });
    this.studio.reloaded$.pipe(skip(1)).subscribe(() => {});
    this.loadStats();
  }

  private loadStats() {
    // Load stats from service
    this.studio.entities$.subscribe(entities => {
      this.totalEntities = entities.length;
    });
  }

  toggle(k: string) { this.selected.has(k) ? this.selected.delete(k) : this.selected.add(k); }

  onSourceSelected(event: {key: string, selected: boolean}) {
    if (event.selected) {
      this.selected.add(event.key);
    } else {
      this.selected.delete(event.key);
    }
  }

  onPreset(p: any) { this.builder?.applyPresetValues(p); }
  savePreset() {
    const b = this.builder; if (!b) return;
    const name = prompt('Preset name:'); if (!name) return;
    this.studio.savePreset(name, { query: b.query, geo: b.geography, classification: b.entityType, minScore: b.minScore }, this.studio.workspace?.key)
        .subscribe(() => this.studio.listPresets(this.studio.workspace?.key).subscribe(p => this.presets = p));
  }
  private cfg() { const b = this.builder!; return { q: b.query.trim(), g: b.geography, c: b.entityType, m: b.minScore }; }
  run() {
    const c = this.cfg(); if (!c.q || !this.selected.size) return;
    this.scanning = true;
    // TODO: Implement runDiscovery when backend is ready
    // this.studio.runDiscovery(c.q, [...this.selected], c.g, c.c, c.m)
    //     .subscribe(r => { 
    //       this.lastRun = r; 
    //       this.scanning = false;
    //       this.updateStats();
    //     });
    setTimeout(() => {
      this.lastRun = { status: 'completed', entitiesFound: 0, sourcesUsed: this.selected.size, duration: '0s' };
      this.scanning = false;
      this.updateStats();
    }, 2000);
  }

  private updateStats() {
    if (this.lastRun) {
      this.totalRuns++;
      this.lastRunTime = new Date().toLocaleTimeString();
    }
  }

  viewResults() {
    // Navigate to output view
    this.route.snapshot.data;
  }

  exportResults() {
    // Export functionality
    console.log('Export results');
  }
}
