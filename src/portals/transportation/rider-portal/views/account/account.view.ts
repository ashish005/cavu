import {Component, TemplateRef, ViewChild} from '@angular/core';

interface Tab { id: string; label: string; }

/** Account — profile and registration in one screen. */
@Component({
  selector: 'app-rider-account-view',
  templateUrl: './account.view.html',
  styles: [`
    :host{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;height:100%;}
  `],
  standalone: false
})
export class RiderAccountView {
  @ViewChild('actionTemplate', {static: true}) actionTemplate!: TemplateRef<any>;
  tabs: Tab[] = [
    { id: 'profile', label: 'Profile' },
    { id: 'registration', label: 'Registration' }
  ];
}
