import {Component, TemplateRef, ViewChild} from '@angular/core';

interface Tab { id: string; label: string; }

/** Alerts, activity & documents — notifications, activity feed and KYC docs. */
@Component({
  selector: 'app-rider-updates-view',
  templateUrl: './updates.view.html',
  styles: [`
    :host{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;height:100%;}
  `],
  standalone: false
})
export class RiderUpdatesView {
  @ViewChild('actionTemplate', {static: true}) actionTemplate!: TemplateRef<any>;
  tabs: Tab[] = [
    { id: 'notifications', label: 'Notifications' },
    { id: 'activity', label: 'Activity' },
    { id: 'documents', label: 'Documents' }
  ];
}
