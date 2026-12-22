import {Component, TemplateRef, ViewChild} from '@angular/core';

interface FinanceTab { id: string; label: string; }

/** Consolidated finance screen — payout plans, payouts & payments. */
@Component({
  selector: 'app-finance-view',
  templateUrl: './finance.view.html',
  styles: [`
    :host { display: flex; flex-direction: column; flex: 1 1 auto; min-height: 0; height: 100%; }
  `],
  standalone: false
})
export class FinanceView {
  @ViewChild('actionTemplate', {static: true}) actionTemplate!: TemplateRef<any>;
  tabs: FinanceTab[] = [
    { id: 'driver-plans', label: 'Driver Plans' },
    { id: 'vehicle-plans', label: 'Vehicle Plans' },
    { id: 'driver-payouts', label: 'Driver Payouts' },
    { id: 'vehicle-payouts', label: 'Vehicle Payouts' },
    { id: 'driver-payments', label: 'Driver Payments' },
    { id: 'contractor-payments', label: 'Contractor Payments' }
  ];
}
