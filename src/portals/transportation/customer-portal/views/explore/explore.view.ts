import {Component, TemplateRef, ViewChild} from '@angular/core';

interface Tab { id: string; label: string; }

/** Fleet & plans + service hubs — browse catalog and locations in one screen. */
@Component({
  selector: 'app-customer-explore-view',
  templateUrl: './explore.view.html',
  styles: [`:host{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;height:100%;}`],
  standalone: false
})
export class ExploreView {
  @ViewChild('actionTemplate', {static: true}) actionTemplate!: TemplateRef<any>;
  tabs: Tab[] = [
    { id: 'catalog', label: 'Fleet & Plans' },
    { id: 'hubs', label: 'Service Hubs' }
  ];
}
