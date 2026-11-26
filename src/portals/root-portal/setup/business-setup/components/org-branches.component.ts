import {Component, EventEmitter, Input, OnDestroy, OnInit, Output, TemplateRef, ViewChild} from "@angular/core";
import {GridUISwitchCellComponent, ViewExtender} from "@app-global";
import {ActivatedRoute} from "@angular/router";
import {OrgBranchService} from "../services/business.service";
import {OrgBranch, OrgBranchQueryOptions} from "../domains/org-branch.serializer";
import {OrgBranchNameCell} from "./grid.cell.component";

@Component({
  templateUrl: './templates/org-branches.html',
  standalone: false
})
export class OrgBranchesComponent extends ViewExtender<OrgBranch> implements OnInit, OnDestroy{
  override coreState: OrgBranchQueryOptions = new OrgBranchQueryOptions();
  constructor(protected override activatedRoute: ActivatedRoute, protected override service: OrgBranchService) {
    super(activatedRoute, service);
    this.gridOptions.columnDefs = [
      {headerName: 'Name', field: 'name', cellTemplate: OrgBranchNameCell },
      {headerName: 'Address', field: 'address'},
      {headerName: 'Website', field: 'websiteUrl'},
      {headerName: 'Demo', field: 'applyDemoSeed', cellTemplate: GridUISwitchCellComponent},
      {headerName: 'Master', field: 'applyMasterSeed', cellTemplate: GridUISwitchCellComponent},
      {headerName: 'Active', field: 'isActive', cellTemplate: GridUISwitchCellComponent}
    ];
  }
  submitted: boolean;
  polling = false;
  private pollTimer: any;

  @ViewChild('footerTemplate', { static: true }) public footerTemplate: TemplateRef<any>;
  @Input() id: string;
  @Output() onOk: EventEmitter<any>= new EventEmitter<any>();
  @Output() onCancel: EventEmitter<any>= new EventEmitter<any>();

  ngOnInit(){
    this.coreState.orgUnitId = this.id;
    this.refreshGrid();
    // re-check shortly after first load in case a seed is already in flight
    setTimeout(() => this.checkSeedPolling(), 1500);
  }

  private hasPendingSeed(): boolean {
    return (this.gridData || []).some(r => [0, 1, 2].includes(r.seedStatus));
  }

  private checkSeedPolling() {
    if (this.hasPendingSeed()) {
      if (!this.polling) {
        this.polling = true;
        this.pollTimer = setInterval(() => {
          if (!this.hasPendingSeed()) { this.stopPolling(); return; }
          this.refreshGrid();
          // re-evaluate once fresh data lands
          setTimeout(() => this.checkSeedPolling(), 800);
        }, 10000);
      }
    } else {
      this.stopPolling();
    }
  }

  private stopPolling() {
    this.polling = false;
    if (this.pollTimer) { clearInterval(this.pollTimer); this.pollTimer = null; }
  }

  override ngOnDestroy() {
    this.stopPolling();
    super.ngOnDestroy();
  }

  actionCb(e){}

  isSeeding(row: any): boolean {
    return [0, 1, 2].includes(row?.seedStatus);
  }

  seedStatusLabel(row: any): string {
    return row?.seedStatusName
      ?? ({ 0: 'Pending', 1: 'Queued', 2: 'Processing', 3: 'Completed', 4: 'Failed' } as any)[row?.seedStatus]
      ?? 'Unknown';
  }

  seedStatusClass(row: any): string {
    switch (row?.seedStatus) {
      case 3: return 'badge-success';
      case 4: return 'badge-danger';
      case 1: case 2: return 'badge-warning';
      default: return 'badge-secondary';
    }
  }

  seed(row: OrgBranch) {
    this.submitted = true;
    this.service.seed({ orgId: row.orgUnitId, orgBranchId: row.id }).subscribe(
      () => { this.submitted = false; this.refreshGrid(); setTimeout(() => this.checkSeedPolling(), 800); },
      () => { this.submitted = false; }
    );
  }
}
