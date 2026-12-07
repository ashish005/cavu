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
  `,
  styles: [`
    .discovery-builder {
      background: var(--st-card, #fff);
      border-radius: 12px;
      border: 1px solid var(--st-border, #e2e8f0);
      padding: 24px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    }

    .builder-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      padding-bottom: 16px;
      border-bottom: 1px solid var(--st-border, #e2e8f0);
    }

    .builder-title {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .builder-title i {
      font-size: 20px;
      color: var(--st-primary, #3b82f6);
    }

    .builder-title h3 {
      font-size: 18px;
      font-weight: 600;
      color: var(--st-text, #1e293b);
      margin: 0;
    }

    .builder-actions {
      display: flex;
      gap: 8px;
    }

    .btn-ai {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
    }

    .btn-ai:hover:not(:disabled) {
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
    }

    .presets-section {
      margin-bottom: 20px;
    }

    .section-label {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      font-weight: 600;
      color: var(--st-muted, #64748b);
      margin-bottom: 12px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .presets-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .preset-chip {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 8px 16px;
      background: var(--st-surface, #f1f5f9);
      border: 1px solid var(--st-border, #e2e8f0);
      border-radius: 20px;
      font-size: 13px;
      font-weight: 500;
      color: var(--st-text, #1e293b);
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .preset-chip:hover {
      background: var(--st-primary, #3b82f6);
      color: white;
      border-color: var(--st-primary, #3b82f6);
      transform: translateY(-1px);
    }

    .preset-chip i {
      font-size: 12px;
    }

    .form-section {
      margin-bottom: 20px;
    }

    .form-group {
      margin-bottom: 16px;
    }

    .form-label {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      font-weight: 600;
      color: var(--st-text, #1e293b);
      margin-bottom: 8px;
    }

    .form-label i {
      color: var(--st-primary, #3b82f6);
      font-size: 12px;
    }

    .form-textarea,
    .form-input,
    .form-select {
      width: 100%;
      padding: 12px 16px;
      border: 1px solid var(--st-border, #e2e8f0);
      border-radius: 8px;
      font-size: 14px;
      color: var(--st-text, #1e293b);
      background: var(--st-card, #fff);
      transition: all 0.2s ease;
    }

    .form-textarea {
      resize: vertical;
      min-height: 100px;
      font-family: inherit;
    }

    .form-textarea:focus,
    .form-input:focus,
    .form-select:focus {
      outline: none;
      border-color: var(--st-primary, #3b82f6);
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }

    .form-textarea::placeholder,
    .form-input::placeholder {
      color: var(--st-muted, #94a3b8);
    }

    .form-hint {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      color: var(--st-muted, #64748b);
      margin-top: 8px;
    }

    .filters-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
      margin-bottom: 24px;
    }

    .ai-recommendations {
      margin-bottom: 24px;
      padding: 20px;
      background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
      border-radius: 12px;
      border: 1px solid var(--st-border, #e2e8f0);
    }

    .ai-header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 16px;
    }

    .ai-header i {
      font-size: 20px;
      color: #667eea;
    }

    .ai-header h4 {
      font-size: 16px;
      font-weight: 600;
      color: var(--st-text, #1e293b);
      margin: 0;
      flex: 1;
    }

    .ai-badge {
      background: #667eea;
      color: white;
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
    }

    .recommendations-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 12px;
    }

    .recommendation-card {
      background: var(--st-card, #fff);
      border: 1px solid var(--st-border, #e2e8f0);
      border-radius: 10px;
      padding: 16px;
      transition: all 0.3s ease;
    }

    .recommendation-card.recommended {
      border-color: #10b981;
      box-shadow: 0 2px 8px rgba(16, 185, 129, 0.1);
    }

    .rec-header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 12px;
    }

    .rec-icon {
      width: 36px;
      height: 36px;
      border-radius: 8px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 14px;
    }

    .rec-info {
      flex: 1;
    }

    .rec-info h5 {
      font-size: 14px;
      font-weight: 600;
      color: var(--st-text, #1e293b);
      margin: 0 0 2px 0;
    }

    .rec-reason {
      font-size: 12px;
      color: var(--st-muted, #64748b);
    }

    .rec-score {
      text-align: center;
    }

    .score-value {
      display: block;
      font-size: 18px;
      font-weight: 700;
      color: var(--st-text, #1e293b);
    }

    .score-label {
      font-size: 11px;
      color: var(--st-muted, #64748b);
      text-transform: uppercase;
    }

    .rec-details {
      display: flex;
      gap: 16px;
      margin-bottom: 12px;
      padding: 8px 0;
      border-top: 1px solid var(--st-border, #e2e8f0);
      border-bottom: 1px solid var(--st-border, #e2e8f0);
    }

    .detail-item {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      color: var(--st-muted, #64748b);
    }

    .detail-item i {
      font-size: 11px;
    }

    .rec-actions {
      display: flex;
      justify-content: flex-end;
    }

    .actions-section {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 20px;
      border-top: 1px solid var(--st-border, #e2e8f0);
    }

    .actions-left,
    .actions-right {
      display: flex;
      gap: 12px;
      align-items: center;
    }

    .btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 10px 20px;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
      border: none;
      text-decoration: none;
    }

    .btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .btn-primary {
      background: var(--st-primary, #3b82f6);
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background: #2563eb;
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
    }

    .btn-secondary {
      background: var(--st-surface, #f1f5f9);
      color: var(--st-text, #1e293b);
      border: 1px solid var(--st-border, #e2e8f0);
    }

    .btn-secondary:hover {
      background: var(--st-border, #e2e8f0);
    }

    .btn-outline {
      background: transparent;
      color: var(--st-text, #1e293b);
      border: 1px solid var(--st-border, #e2e8f0);
    }

    .btn-outline:hover {
      background: var(--st-surface, #f1f5f9);
      border-color: var(--st-primary, #3b82f6);
    }

    .btn-lg {
      padding: 12px 24px;
      font-size: 15px;
    }

    .btn-sm {
      padding: 6px 12px;
      font-size: 12px;
    }

    .status-info {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-top: 16px;
      padding: 12px 16px;
      background: #fef3c7;
      border: 1px solid #f59e0b;
      border-radius: 8px;
      color: #92400e;
      font-size: 13px;
    }

    .status-info i {
      color: #f59e0b;
    }

    @media (max-width: 768px) {
      .filters-grid {
        grid-template-columns: 1fr;
      }
      
      .actions-section {
        flex-direction: column;
        gap: 16px;
        align-items: stretch;
      }
      
      .actions-left,
      .actions-right {
        justify-content: center;
      }
      
      .recommendations-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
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
