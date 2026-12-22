import {Component, TemplateRef, ViewChild} from '@angular/core';

interface OpsTab { id: string; label: string; }

/**
 * Consolidated operations screen — prototype-style tabs over the shared
 * agreement / KYC / dispatch views instead of separate routes per entity.
 */
@Component({
  selector: 'app-operations-view',
  templateUrl: './operations.view.html',
  styles: [`
    :host { display: flex; flex-direction: column; flex: 1 1 auto; min-height: 0; height: 100%; }
  `],
  standalone: false
})
export class OperationsView {
  @ViewChild('actionTemplate', {static: true}) actionTemplate!: TemplateRef<any>;
  tabs: OpsTab[] = [
    { id: 'agreements', label: 'Agreements' },
    { id: 'payments', label: 'Payments' },
    { id: 'kyc', label: 'KYC Review' },
    { id: 'trips', label: 'Trips' },
    { id: 'assignments', label: 'Assignments' },
    { id: 'receipts', label: 'Receipts' },
    { id: 'tracker', label: 'Tracker' }
  ];
}
