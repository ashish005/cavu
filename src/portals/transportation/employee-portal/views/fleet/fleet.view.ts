import {Component, TemplateRef, ViewChild} from '@angular/core';

interface FleetTab { id: string; label: string; }

/** Consolidated fleet screen — assets, people & inspections over shared views. */
@Component({
  selector: 'app-fleet-view',
  templateUrl: './fleet.view.html',
  styles: [`
    :host { display: flex; flex-direction: column; flex: 1 1 auto; min-height: 0; height: 100%; }
  `],
  standalone: false
})
export class FleetView {
  @ViewChild('actionTemplate', {static: true}) actionTemplate!: TemplateRef<any>;
  tabs: FleetTab[] = [
    { id: 'vehicles', label: 'Vehicles' },
    { id: 'drivers', label: 'Drivers' },
    { id: 'contractors', label: 'Contractors' },
    { id: 'inspections', label: 'Inspections' }
  ];
}
