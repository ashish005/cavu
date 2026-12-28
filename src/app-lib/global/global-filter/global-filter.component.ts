import {Component, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild} from "@angular/core";
import {finalize, last, switchMap, take, takeWhile, timer} from "rxjs";
import {AlertService, AppSetup, AppSetupService, MessageSeverity, SharedService} from "@app-global";

@Component({selector:'st-global-filter',
    standalone: false,
  templateUrl: './templates/global-filter.html'
})
export class GlobalFilterComponent implements OnInit {
  @ViewChild('footerTemplate', { static: true }) public footerTemplate: TemplateRef<any>;
  orgSetup: AppSetup;

  @Input() id: string;
  @Output() onOk: EventEmitter<any> = new EventEmitter<any>();

  /** Last reported seed status per branch id (Pending/Seeding/Completed/Failed). */
  seedStates: { [branchId: string]: string } = {};

  constructor(public alertService: AlertService,
              public setupService: AppSetupService,
              private sharedService: SharedService) {}

  ngOnInit(){
      this.orgSetup = this.setupService.appSetup;
  }

  get branches(): any[] { return this.orgSetup?.branches || []; }

  trackById = (_: number, branch: any) => branch?.id;

  isSyncing(branch: any): boolean { return !!branch.syncInitiated; }

  statusLabel(branch: any): string {
      if (branch.isMasterSeedApplied || this.seedStates[branch.id] === 'Completed') { return 'Synced'; }
      if (this.isSyncing(branch) || this.seedStates[branch.id] === 'Seeding') { return 'Syncing…'; }
      if (this.seedStates[branch.id] === 'Failed') { return 'Failed'; }
      return 'Pending';
  }

  /**
   * Queues master seed for the branch, then polls seed status until it
   * completes/fails (same contract as the org-setup wizard's seed step).
   */
  syncBranch(branch: any) {
      if (this.isSyncing(branch)) { return; }
      branch.syncInitiated = true;
      branch.syncError = null;
      this.seedStates[branch.id] = 'Seeding';
      const toastKey = `branch-sync-${branch.id}`;
      this.alertService.showStickyKeyedMessage(
          toastKey, 'Branch Sync', `Syncing ${branch.name} master data…`, MessageSeverity.wait);

      this.setupService.seederOrgBranchAsync(branch.id).pipe(
          switchMap(() => timer(0, 3000).pipe(take(200))),
          switchMap(() => this.setupService.seedStatus(branch.id)),
          takeWhile((s: any) => !AppSetupService.SEED_DONE.includes(s?.status), true),
          last(),
          finalize(() => { branch.syncInitiated = false; })
      ).subscribe({
          next: (s: any) => {
              this.alertService.clearStickyKeyedMessage(toastKey);
              this.seedStates[branch.id] = s?.status || 'Completed';
              if (s?.status === 'Completed') {
                  branch.isMasterSeedApplied = true;
                  this.alertService.showMessage('Branch Sync', `${branch.name} synced successfully.`, MessageSeverity.success);
              } else {
                  branch.syncError = s?.status === 'Failed'
                      ? (s?.lastError || 'Seed failed. Please try again.')
                      : 'Sync is taking longer than expected — it continues in the background.';
                  this.alertService.showMessage('Branch Sync', branch.syncError, MessageSeverity.error);
              }
          },
          error: (e) => {
              this.alertService.clearStickyKeyedMessage(toastKey);
              this.seedStates[branch.id] = 'Failed';
              branch.syncError = e?.error?.message || 'Sync could not be started.';
              this.alertService.showMessage('Branch Sync', branch.syncError, MessageSeverity.error);
          }
      });
  }

  close() { this.sharedService.destroy(); }
}
