import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AiStudioService, SourceRecommendation } from '../../ai-studio.service';

/** Query builder card — presets, intent, geo, classification, gate, actions. */
@Component({
  selector: 'app-discovery-builder',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <section class="discovery-builder">
    <div class="builder-header">
      <div class="builder-title">
        <i class="fa fa-search-plus"></i>
        <h3>Query Builder</h3>
      </div>
      <div class="builder-actions">
        <button class="btn btn-sm btn-ai" (click)="analyzeSources()" [disabled]="!query.trim() || analyzing">
          <i class="fa" [class.fa-spinner]="analyzing" [class.fa-spin]="analyzing" [class.fa-magic]="!analyzing"></i>
          {{ analyzing ? 'Analyzing...' : 'AI Select Sources' }}
        </button>
        <button class="btn btn-sm btn-outline" (click)="clearForm()" *ngIf="hasContent">
          <i class="fa fa-times"></i> Clear
        </button>
      </div>
    </div>

    <!-- Presets -->
    <div class="presets-section" *ngIf="presets.length">
      <div class="section-label">
        <i class="fa fa-bookmark"></i>
        <span>Saved Searches</span>
      </div>
      <div class="presets-grid">
        <button class="preset-chip" *ngFor="let p of presets" (click)="applyPreset.emit(p)">
          <i class="fa fa-search"></i>
          {{ p.name }}
        </button>
      </div>
    </div>

    <!-- Query Input -->
    <div class="form-section">
      <div class="form-group">
        <label class="form-label">
          <i class="fa fa-bullseye"></i>
          Discovery Intent & Signal Query
        </label>
        <textarea 
          [(ngModel)]="query" 
          rows="4" 
          class="form-textarea"
          placeholder="Describe your target audience or discovery goal...&#10;&#10;e.g., B2B companies modernizing legacy portals, hiring platform engineers, seeking digital transformation partners..."
          (input)="onQueryChange()">
        </textarea>
        <div class="form-hint">
          <i class="fa fa-info-circle"></i>
          Be specific about your target criteria for better results
        </div>
      </div>
    </div>

    <!-- Filters Row -->
    <div class="filters-grid">
      <div class="form-group">
        <label class="form-label">
          <i class="fa fa-map-marker-alt"></i>
          Geographic Targeting
        </label>
        <input 
          [(ngModel)]="geography" 
          class="form-input"
          placeholder="Global, US, Europe, Asia..."
          (input)="onQueryChange()"/>
      </div>

      <div class="form-group">
        <label class="form-label">
          <i class="fa fa-tags"></i>
          Entity Classification
        </label>
        <select [(ngModel)]="entityType" class="form-select" (change)="onQueryChange()">
          <option *ngFor="let c of classes" [value]="c">{{ c }}</option>
        </select>
      </div>

      <div class="form-group">
        <label class="form-label">
          <i class="fa fa-sliders-h"></i>
          Min Confidence Gate
        </label>
        <select [(ngModel)]="minScore" class="form-select">
          <option *ngFor="let g of gates" [ngValue]="g">{{ g }} / 100</option>
        </select>
      </div>
    </div>

    <!-- AI Recommendations -->
    <div class="ai-recommendations" *ngIf="recommendations.length > 0">
      <div class="ai-header">
        <i class="fa fa-magic"></i>
        <h4>AI-Recommended Sources</h4>
        <span class="ai-badge">{{ recommendations.length }} found</span>
      </div>
      <div class="recommendations-grid">
        <div class="recommendation-card" *ngFor="let rec of recommendations" [class.recommended]="rec.recommended">
          <div class="rec-header">
            <div class="rec-icon">
              <i class="fa fa-satellite-dish"></i>
            </div>
            <div class="rec-info">
              <h5>{{ rec.key | titlecase }}</h5>
              <span class="rec-reason">{{ rec.reason }}</span>
            </div>
            <div class="rec-score">
              <span class="score-value">{{ rec.confidence }}%</span>
              <span class="score-label">confidence</span>
            </div>
          </div>
          <div class="rec-details">
            <div class="detail-item">
              <i class="fa fa-bullseye"></i>
              <span>{{ rec.matches }} keyword matches</span>
            </div>
            <div class="detail-item">
              <i class="fa fa-chart-line"></i>
              <span>Score: {{ rec.score }}</span>
            </div>
          </div>
          <div class="rec-actions">
            <button class="btn btn-sm" [class.btn-primary]="!isSourceSelected(rec.key)" [class.btn-secondary]="isSourceSelected(rec.key)" (click)="toggleSourceRecommendation(rec)">
              <i class="fa" [class.fa-plus]="!isSourceSelected(rec.key)" [class.fa-check]="isSourceSelected(rec.key)"></i>
              {{ isSourceSelected(rec.key) ? 'Selected' : 'Select' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Action Buttons -->
    <div class="actions-section">
      <div class="actions-left">
        <button class="btn btn-primary" (click)="saveSearch.emit()" [disabled]="!query.trim()">
          <i class="fa fa-save"></i>
          Save Search
        </button>
      </div>
      <div class="actions-right">
        <button class="btn btn-secondary" (click)="clearForm()" *ngIf="hasContent">
          <i class="fa fa-undo"></i>
          Reset
        </button>
        <button class="btn btn-outline" *ngIf="hasLastRun" (click)="rerun.emit()">
          <i class="fa fa-redo"></i>
          Re-run
        </button>
        <button class="btn btn-primary btn-lg" [disabled]="!query.trim() || !armedCount || scanning" (click)="run.emit()">
          <i class="fa" [class.fa-spinner]="scanning" [class.fa-spin]="scanning" [class.fa-play]="!scanning"></i>
          {{ scanning ? 'Scanning Sources...' : 'Run Discovery' }}
        </button>
      </div>
    </div>

    <!-- Status Info -->
    <div class="status-info" *ngIf="armedCount === 0">
      <i class="fa fa-exclamation-triangle"></i>
      <span>Please arm at least one discovery source to run</span>
    </div>
  </section>
  `})
export class DiscoveryBuilderComponent {
  studio = inject(AiStudioService);
  @Input() presets: any[] = []; @Input() classes: string[] = []; @Input() gates: number[] = [];
  @Input() armedCount = 0; @Input() scanning = false; @Input() hasLastRun = false;
  @Input() selectedSources: Set<string> = new Set();
  @Output() applyPreset = new EventEmitter<any>(); @Output() saveSearch = new EventEmitter<void>();
  @Output() run = new EventEmitter<void>(); @Output() rerun = new EventEmitter<void>();
  @Output() sourceSelected = new EventEmitter<{key: string, selected: boolean}>();
  
  query = ''; geography = 'Global'; entityType = 'Prospect'; minScore = 75;
  recommendations: SourceRecommendation[] = [];
  analyzing = false;

  get hasContent(): boolean {
    return !!(this.query.trim() || this.geography !== 'Global' || this.entityType !== 'Prospect' || this.minScore !== 75);
  }

  /** Parent pushes preset values in via apply(); call after preset click too. */
  applyPresetValues(p: any) { 
    const q = p.query ?? {}; 
    this.query = q.query ?? this.query; 
    this.geography = q.geo ?? this.geography; 
    this.entityType = q.classification ?? this.entityType; 
    this.minScore = q.minScore ?? this.minScore; 
    this.onQueryChange();
  }

  onQueryChange() {
    // Debounce AI analysis
    if (this.query.trim().length > 10) {
      this.analyzeSources();
    } else {
      this.recommendations = [];
    }
  }

  analyzeSources() {
    if (!this.query.trim()) return;
    
    this.analyzing = true;
    this.studio.analyzeQueryForSources(this.query, this.entityType, this.geography)
      .subscribe(recommendations => {
        this.recommendations = recommendations;
        this.analyzing = false;
      });
  }

  isSourceSelected(key: string): boolean {
    return this.selectedSources.has(key);
  }

  toggleSourceRecommendation(rec: SourceRecommendation) {
    const isSelected = this.selectedSources.has(rec.key);
    this.sourceSelected.emit({ key: rec.key, selected: !isSelected });
  }

  clearForm() {
    this.query = '';
    this.geography = 'Global';
    this.entityType = 'Prospect';
    this.minScore = 75;
    this.recommendations = [];
  }
}
