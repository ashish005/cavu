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
@Component({selector:'app-discovery-studio-view',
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
  `})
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
