import {Component, NgModule, OnInit, TemplateRef, ViewChild, inject} from "@angular/core";
import {CommonModule} from "@angular/common";
import {RouterModule, Routes} from "@angular/router";
import {PartyViewsModule} from "./party-views.module";
import {PartyListView} from "./views/party-list.view";
import {PartyDetailView} from "./views/party-detail.view";
import {PartyApiService} from "./services/party-api.service";
import {PartyLookups, PartyRole, roleLabel} from "./domains/party.models";
import {moduleGuard} from "app/global/services/orgwise/entitlement/module.guard";

/**
 * Hosts the party screens inside a sector portal. The portal layout owns the page header, so this shell only
 * forwards the active view's pageTitleTemplate / actionTemplate and prepends the role tabs to the action slot.
 */
@Component({
    selector: 'party-portal-shell',
    standalone: false,
    template: `
        <ng-template #shellActions>
            <div class="nav-active-border b-theme bottom sec-tabs">
                <a class="nav-link" *ngFor="let t of tabs" [routerLink]="[t.path]" routerLinkActive="active">{{ label(t.role).plural }}</a>
            </div>
            <ng-container *ngTemplateOutlet="viewActionTemplate"></ng-container>
        </ng-template>
        <div class="d-flex flex-column flex" style="min-width: 0">
            <div class="d-flex flex" style="min-height: 0">
                <router-outlet (activate)="onActivate($event)"></router-outlet>
            </div>
        </div>`
})
export class PartyPortalShell implements OnInit {
    @ViewChild('shellActions', {static: true}) shellActions: TemplateRef<any>;

    /** Read by the portal layout's (activate) sync — forwards the active view's title template. */
    pageTitleTemplate: TemplateRef<any> | null = null;
    /** The layout's action slot: role tabs + whatever the active view provides. */
    actionTemplate: TemplateRef<any> | null = null;
    viewActionTemplate: TemplateRef<any> | null = null;

    readonly tabs: Array<{path: string; role: PartyRole}> = [
        {path: 'customers', role: 'customer'},
        {path: 'vendors', role: 'vendor'},
        {path: 'employees', role: 'employee'}
    ];

    private lookups: PartyLookups | null = null;
    private readonly api = inject(PartyApiService);

    ngOnInit() {
        this.actionTemplate = this.shellActions;
        this.api.lookups().subscribe({next: l => this.lookups = l, error: () => {}});
    }

    label(role: PartyRole) { return roleLabel(role, this.lookups); }

    onActivate(view: any) {
        this.pageTitleTemplate = view?.pageTitleTemplate ?? null;
        this.viewActionTemplate = view?.actionTemplate ?? null;
    }
}

/** Mounted by portal routes with data { embedded: true } (see core-modules/index.ts). */
const roleRoutes = (path: string, role: PartyRole, module: string, title: string) => [
    {
        path, data: {role, module, title, header: title},
        children: [
            {path: '', component: PartyListView, canMatch: [moduleGuard], data: {role, module, title, header: title}},
            {path: ':id', component: PartyDetailView, canMatch: [moduleGuard], data: {role, module, title, header: title}}
        ]
    }
];

const routes: Routes = [
    {
        path: '', component: PartyPortalShell,
        children: [
            {path: '', pathMatch: 'full', redirectTo: 'customers'},
            ...roleRoutes('customers', 'customer', 'FIN', 'Customers'),
            ...roleRoutes('vendors', 'vendor', 'VEN', 'Vendors'),
            ...roleRoutes('employees', 'employee', 'EMP', 'Employees'),
            {path: '**', redirectTo: 'customers'}
        ]
    }
];

@NgModule({
    imports: [CommonModule, RouterModule.forChild(routes), PartyViewsModule],
    declarations: [PartyPortalShell]
})
export class PartyPortalModule {}
