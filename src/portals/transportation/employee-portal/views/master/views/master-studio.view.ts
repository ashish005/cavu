import {Component} from '@angular/core';

interface StudioTab { id: string; label: string; }

/** Consolidated master-data screen — entity tabs over the shared CRUD views. */
@Component({
    selector: 'app-master-studio-view',
    templateUrl: './master-studio.html',
    styles: [`
        .studio-body { display: flex; flex-direction: column; min-height: 0; overflow-y: auto; }
        .studio-body > * { display: flex; flex-direction: column; flex: 1 1 auto; min-height: 0; }
    `],
    standalone: false
})
export class MasterStudioView {
    tabs: StudioTab[] = [
        { id: 'locations', label: 'Service Locations' },
        { id: 'plans', label: 'Rental Plans' },
        { id: 'models', label: 'Rental Models' },
        { id: 'booking-types', label: 'Booking Types' }
    ];
    active = 'locations';

    select(id: string) { this.active = id; }
}
