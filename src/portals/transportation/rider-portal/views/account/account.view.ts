import {Component} from '@angular/core';

interface Tab { id: string; label: string; }

/** Account — profile and registration in one screen. */
@Component({
  selector: 'app-rider-account-view',
  templateUrl: './account.view.html',
  styles: [`
    .tab-body { display: flex; flex-direction: column; overflow-y: auto; }
    .tab-body > * { flex: 1 1 auto; min-height: 0; }
  `],
  standalone: false
})
export class RiderAccountView {
  tabs: Tab[] = [
    { id: 'profile', label: 'Profile' },
    { id: 'registration', label: 'Registration' }
  ];
  active = 'profile';

  select(id: string) { this.active = id; }
}
