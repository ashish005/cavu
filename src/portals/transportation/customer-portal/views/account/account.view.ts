import {Component} from '@angular/core';

interface Tab { id: string; label: string; }

/** Account — profile, KYC documents and notifications in one screen. */
@Component({
  selector: 'app-customer-account-view',
  templateUrl: './account.view.html',
  standalone: false
})
export class AccountView {
  tabs: Tab[] = [
    { id: 'profile', label: 'Profile' },
    { id: 'documents', label: 'Documents' },
    { id: 'activity', label: 'Activity' },
    { id: 'notifications', label: 'Notifications' }
  ];
  active = 'profile';

  select(id: string) { this.active = id; }
}
