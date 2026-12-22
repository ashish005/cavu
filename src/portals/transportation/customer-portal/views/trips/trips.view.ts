import {Component, TemplateRef, ViewChild} from '@angular/core';

interface Tab { id: string; label: string; }

/** My trips & billing — bookings, agreements, payments and damages in one screen. */
@Component({
  selector: 'app-customer-trips-view',
  templateUrl: './trips.view.html',
  styles: [`
    :host{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;height:100%;}
  `],
  standalone: false
})
export class CustomerTripsView {
  @ViewChild('actionTemplate', {static: true}) actionTemplate!: TemplateRef<any>;
  tabs: Tab[] = [
    { id: 'bookings', label: 'My Bookings' },
    { id: 'agreements', label: 'My Agreements' },
    { id: 'payments', label: 'Payments' },
    { id: 'damages', label: 'Damages' }
  ];
}
