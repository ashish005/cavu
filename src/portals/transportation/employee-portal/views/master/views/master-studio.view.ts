import {Component, TemplateRef, ViewChild} from '@angular/core';

interface StudioTab { id: string; label: string; }

/** Consolidated master-data screen — entity tabs over the shared CRUD views. */
@Component({
    selector: 'app-master-studio-view',
    templateUrl: './master-studio.html',
    styles: [`
        :host { display: flex; flex-direction: column; flex: 1 1 auto; min-height: 0; height: 100%; }
    `],
    standalone: false
})
export class MasterStudioView {
  @ViewChild('actionTemplate', {static: true}) actionTemplate!: TemplateRef<any>;
    tabs: StudioTab[] = [
        { id: 'locations', label: 'Service Locations' },
        { id: 'plans', label: 'Rental Plans' },
        { id: 'models', label: 'Rental Models' },
        { id: 'booking-types', label: 'Booking Types' }
    ];
}
