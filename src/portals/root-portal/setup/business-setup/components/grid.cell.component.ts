import {Component, OnDestroy} from "@angular/core";
import {ASIDE_CLASS, ASIDE_SIZE, SharedService, DynamicComponent, AlertService, MessageSeverity} from "@app-global";
import {OrgModulePermissionComponent} from "./module-permission.component";
import {OrgBranchesComponent} from "./org-branches.component";
import {BusinessService, OrgBranchService} from "../services/business.service";
import {Observable, Subscription} from "rxjs";

@Component({
    standalone: false,
    template: `<button class="btn btn-xs" (click)="seed()" [disabled]="submitted">
        <i *ngIf="submitted" class='fa fa-circle-o-notch fa-spin'></i>
        <span>Seed</span>
    </button>
    {{ context.name }}
    `
})
export class OrgBranchNameCell extends DynamicComponent implements OnDestroy{
    submitted: boolean = false;
    subs: Subscription;
    constructor(private branchService: OrgBranchService) { super(); }
    seed() {
        const req = {
            orgId: this.context.orgUnitId,
            orgBranchId: this.context.id
        };
        this.submitted = true;
        this.subs = this.branchService.seed(req).subscribe((r: any)=> {
            this.submitted = false;
        }, ()=>{
            this.submitted = false;
        });
    }

    ngOnDestroy() {
        this.subs?.unsubscribe();
    }
}

@Component({
    standalone: false,
    template: `{{ context.businessTypeName }} <small>{{context.sectorName}}</small>`
})
export class BusinessCell extends DynamicComponent {
    constructor(private sharedService: SharedService) { super(); }
}

@Component({
    standalone: false,
    template: `<div *ngFor="let h of context[col?.field] || []" class="text-xs">{{ h }}</div>`
})
export class HostNamesCell extends DynamicComponent {}

@Component({
    standalone: false,
    template: `
    <button class="btn btn-xs btn-icon" title="Branches" (click)="showBranchesPopup(context)">
        <i class="fa fa-sitemap"></i>
    </button>
    <button class="btn btn-xs btn-icon" title="Module Permission" (click)="showPermissionPopup(context)">
        <i class="fa fa-shield-alt"></i>
    </button>
    <button class="btn btn-xs btn-icon" title="Activate" (click)="activateOrg(context)" [disabled]="activating">
        <i *ngIf="activating" class="fa fa-circle-o-notch fa-spin"></i>
        <i *ngIf="!activating" class="fa fa-play"></i>
    </button>`
})
export class BusinessActionsCell extends DynamicComponent {
    activating = false;
    constructor(private sharedService: SharedService, private alertService: AlertService, private service: BusinessService) { super(); }

    activateOrg(data: any) {
        this.activating = true;
        const req = { tenantId: data.id, orgId: data.orgUnitId };
        this.service.activatOwner(data.id, req).subscribe({
            next: (resp: any) => {
                this.activating = false;
                this.alertService.showMessage('Success', resp.message || 'Organization activated successfully', MessageSeverity.success);
            },
            error: (err) => {
                this.activating = false;
                this.alertService.showMessage('Error', 'Failed to activate organization', MessageSeverity.error);
            }
        });
    }

    showBranchesPopup(data: any) {
        const popup = {
            header: {text: `Branches ${data.name}`, desc: `Branches for ${data.name}`},
            aside: ASIDE_CLASS.RIGHT,
            size: ASIDE_SIZE.W_50
        };
        const inputData: any = { id: data.orgUnitId };
        let modal$ = this.sharedService.showCustomPopup(OrgBranchesComponent, popup, inputData);
        modal$.then((resp) => { this.sharedService.destroy(); }, (err) => { this.sharedService.destroy(); });
    }

    showPermissionPopup(data: any) {
        const popup = {
            header: {text: `Module Permission ${data.name}`, desc: `Set Module Permissions for ${data.name}`},
            aside: ASIDE_CLASS.RIGHT,
            size: ASIDE_SIZE.W_50
        };
        const inputData: any = { id: data.id, data: data };
        let modal$ = this.sharedService.showCustomPopup(OrgModulePermissionComponent, popup, inputData);
        modal$.then((resp) => { this.sharedService.destroy(); }, (err) => { this.sharedService.destroy(); });
    }
}
