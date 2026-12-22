import {Component} from '@angular/core';

interface Tab { id: string; label: string; }

/** Fleet & plans + service hubs — browse catalog and locations in one screen. */
@Component({
  selector: 'app-customer-explore-view',
  templateUrl: './explore.view.html',
  standalone: false
})
export class ExploreView {
  tabs: Tab[] = [
    { id: 'catalog', label: 'Fleet & Plans' },
    { id: 'hubs', label: 'Service Hubs' }
  ];
  active = 'catalog';

  select(id: string) { this.active = id; }
}
