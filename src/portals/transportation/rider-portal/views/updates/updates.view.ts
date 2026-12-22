import {Component} from '@angular/core';

interface Tab { id: string; label: string; }

/** Alerts, activity & documents — notifications, activity feed and KYC docs. */
@Component({
  selector: 'app-rider-updates-view',
  templateUrl: './updates.view.html',
  styles: [`
    .tab-body { display: flex; flex-direction: column; overflow-y: auto; }
    .tab-body > * { flex: 1 1 auto; min-height: 0; }
  `],
  standalone: false
})
export class RiderUpdatesView {
  tabs: Tab[] = [
    { id: 'notifications', label: 'Notifications' },
    { id: 'activity', label: 'Activity' },
    { id: 'documents', label: 'Documents' }
  ];
  active = 'notifications';

  select(id: string) { this.active = id; }
}
