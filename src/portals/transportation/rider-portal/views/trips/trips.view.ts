import {Component} from '@angular/core';

interface Tab { id: string; label: string; }

/** My rides & rentals — bookings, rentals, payments and damages in one screen. */
@Component({
  selector: 'app-rider-trips-view',
  templateUrl: './trips.view.html',
  styles: [`
    .tab-body { display: flex; flex-direction: column; overflow-y: auto; }
    .tab-body > * { flex: 1 1 auto; min-height: 0; }
  `],
  standalone: false
})
export class RiderTripsView {
  tabs: Tab[] = [
    { id: 'bookings', label: 'My Bookings' },
    { id: 'rentals', label: 'My Rentals' },
    { id: 'payments', label: 'Payments' },
    { id: 'damages', label: 'Damages' }
  ];
  active = 'bookings';

  select(id: string) { this.active = id; }
}
