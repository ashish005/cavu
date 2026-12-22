import {Component, TemplateRef, ViewChild} from '@angular/core';

interface Tab { id: string; label: string; }

/** Account — profile, KYC documents and notifications in one screen. */
@Component({
  selector: 'app-customer-account-view',
  templateUrl: './account.view.html',
  styles: [`:host{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;height:100%;}`],
  standalone: false
})
export class AccountView {
  @ViewChild('actionTemplate', {static: true}) actionTemplate!: TemplateRef<any>;
  tabs: Tab[] = [
    { id: 'profile', label: 'Profile' },
    { id: 'documents', label: 'Documents' },
    { id: 'activity', label: 'Activity' },
    { id: 'notifications', label: 'Notifications' }
  ];
}
