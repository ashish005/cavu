import {Component, DestroyRef, Directive, OnInit, inject} from "@angular/core";
import {ActivatedRoute} from "@angular/router";
import {takeUntilDestroyed} from "@angular/core/rxjs-interop";
import {Observable, finalize} from "rxjs";
import {
    AlertService,
    DateFormatCell, errorMessageOf,
    FullDateFormatCell,
    MessageSeverity,
    OrgAdminGridEvents,
    ViewExtender
} from "@app-global";
import {
    BranchDto, BranchQueryOptions, BranchRow, HostDto, HostRow, SearchQueryOptions
} from "../domains/org-admin.models";
import {
    BranchGridService, HostGridService, OrgAdminApiService
} from "../services/org-admin-api.service";
import {
    BranchNameCell, BranchSeedCell, HostNameCell
} from "../grid-cells/org-admin-cells";

/** Grid page with a right-hand editor: filter reset, saving state and error handling shared by the structure pages. */
@Directive()
abstract class EditableGrid<T> extends ViewExtender<T> {
    protected readonly destroyRef = inject(DestroyRef);
    protected readonly alerts = inject(AlertService);
    saving = false;
    editError: string | null = null;

    protected abstract readonly loadError: string;

    get errorText() { return this.errorMsg ? errorMessageOf(this.errorMsg, this.loadError) : null; }

    actionCb(row: any) { this.open(row); }
    abstract open(row: any): void;

    applyFilter() {
        this.coreState.skip = 0;
        this.coreState.page = 1;
        this.populateGrid();
    }

    /** Runs a save; on success shows the message, closes the editor (via `done`) and reloads the grid. */
    protected run<R>(call: Observable<R>, message: (r: R) => string, done: () => void, fallback: string) {
        this.saving = true;
        this.editError = null;
        call.pipe(finalize(() => this.saving = false), takeUntilDestroyed(this.destroyRef)).subscribe({
            next: r => { this.alerts.showMessage('Saved', message(r), MessageSeverity.success); done(); this.populateGrid(); },
            error: e => this.editError = errorMessageOf(e, fallback)
        });
    }

    protected listen(handlers: Record<string, (row: any) => void>) {
        this.events.actions$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(a => handlers[a.action]?.(a.row));
    }

    protected abstract readonly events: OrgAdminGridEvents;
}

/** Branches: add, edit, close, choose the head branch, and see each branch's setup. */
@Component({standalone: false, templateUrl: './templates/branches.html'})
export class OrgBranchesView extends EditableGrid<BranchRow> implements OnInit {
    override coreState = new BranchQueryOptions();
    protected readonly loadError = 'The branches could not be loaded.';
    editing: {id: string | null; row: BranchRow | null; model: BranchDto} | null = null;
    /** IANA time zones for the branch form (from the browser). */
    readonly timeZones: string[] = typeof (Intl as any).supportedValuesOf === 'function' ? (Intl as any).supportedValuesOf('timeZone') : [];

    constructor(public override service: BranchGridService, public override activatedRoute: ActivatedRoute,
                private api: OrgAdminApiService, protected readonly events: OrgAdminGridEvents) {
        super(activatedRoute, service);
        this.gridOptions.header = {...this.gridOptions.header, add: false, edit: true, delete: false};
        this.gridOptions.columnDefs = [
            {headerName: 'Branch', field: 'name', cellTemplate: BranchNameCell},
            {headerName: 'Contact', field: 'contactLabel'},
            {headerName: 'Members', field: 'memberCount', class: 'text-right'},
            {headerName: 'Setup', field: 'seedStatus', cellTemplate: BranchSeedCell},
            {headerName: 'Added', field: 'createdAt', cellTemplate: DateFormatCell}
        ];
    }

    ngOnInit() {
        this.listen({open: r => this.open(r), reseed: r => this.reseed(r)});
        this.populateGrid();
    }

    open(row: BranchRow | null) {
        this.editError = null;
        this.editing = {
            id: row?.id ?? null, row,
            model: {
                name: row?.name ?? '', address: row?.address ?? null, websiteUrl: row?.websiteUrl ?? null, contactName: row?.contactName ?? null,
                contactNo: row?.contactNo ?? null, emailId: row?.emailId ?? null, isSelfAdministration: row?.isSelfAdministration ?? false, isActive: row?.isActive ?? true,
                countryCode: row?.countryCode ?? null, region: row?.region ?? null, city: row?.city ?? null, postalCode: row?.postalCode ?? null,
                timeZone: row?.timeZone ?? null, taxRegistrationNo: row?.taxRegistrationNo ?? null, currencyCode: row?.currencyCode ?? null
            }
        };
    }

    save() {
        const e = this.editing;
        if (!e) { return; }
        if (!e.model.name?.trim()) { this.editError = 'Give the branch a name.'; return; }
        this.run(e.id ? this.api.updateBranch(e.id, e.model) : this.api.createBranch(e.model),
            b => e.id ? `${b.name} saved.` : `${b.name} added. It is being set up and will be ready in a minute or two.`,
            () => this.editing = null, 'The branch could not be saved.');
    }

    makeHead() {
        const row = this.editing?.row;
        if (!row || !confirm(`Make ${row.name} the head branch?`)) { return; }
        this.run(this.api.makeHeadBranch(row.id), b => `${b.name} is now the head branch.`, () => this.editing = null, 'The head branch could not change.');
    }

    reseed(row: BranchRow) {
        if (!confirm(`Run the setup of ${row.name} again? Anything already set up is kept.`)) { return; }
        this.api.reseedBranch(row.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
            next: () => { this.alerts.showMessage('Queued', `${row.name} will be set up again shortly.`, MessageSeverity.info); this.populateGrid(); },
            error: e => this.alerts.showMessage('Not queued', errorMessageOf(e, 'Could not queue the setup.'), MessageSeverity.error)
        });
    }
}

/** Host names (domains) the organisation is reached on. */
@Component({standalone: false, templateUrl: './templates/hosts.html'})
export class OrgHostsView extends EditableGrid<HostRow> implements OnInit {
    override coreState = new SearchQueryOptions();
    protected readonly loadError = 'The host names could not be loaded.';
    editing: {id: number | null; model: HostDto} | null = null;

    constructor(public override service: HostGridService, public override activatedRoute: ActivatedRoute,
                private api: OrgAdminApiService, protected readonly events: OrgAdminGridEvents) {
        super(activatedRoute, service);
        this.gridOptions.header = {...this.gridOptions.header, add: false, edit: true, delete: false};
        this.gridOptions.columnDefs = [
            {headerName: 'Host name', field: 'hostName', cellTemplate: HostNameCell},
            {headerName: 'Added', field: 'createdAt', cellTemplate: FullDateFormatCell}
        ];
    }

    ngOnInit() {
        this.listen({open: r => this.open(r)});
        this.populateGrid();
    }

    open(row: HostRow | null) {
        this.editError = null;
        this.editing = {id: row ? Number(row.id) : null, model: {hostName: row?.hostName ?? '', enable: row?.enable ?? true, isUnderConstruction: row?.isUnderConstruction ?? false}};
    }

    save() {
        const e = this.editing;
        if (!e) { return; }
        if (!e.model.hostName?.trim()) { this.editError = 'Enter the host name.'; return; }
        this.run(e.id ? this.api.updateHost(e.id, e.model) : this.api.createHost(e.model), h => `${h.hostName} saved.`, () => this.editing = null, 'The host name could not be saved.');
    }

    remove() {
        const e = this.editing;
        if (!e?.id || !confirm(`Remove ${e.model.hostName}? Visitors will no longer reach your organisation on it.`)) { return; }
        this.run(this.api.deleteHost(e.id), () => `${e.model.hostName} removed.`, () => this.editing = null, 'The host name could not be removed.');
    }
}
