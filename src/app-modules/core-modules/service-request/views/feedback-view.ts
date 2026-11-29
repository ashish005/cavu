import {Component, DestroyRef, inject, OnInit} from "@angular/core";
import {ActivatedRoute} from "@angular/router";
import {finalize} from "rxjs";
import {
    AlertService,
    errorMessageOf,
    FullDateFormatCell,
    MessageSeverity,
    OrgAdminGridEvents,
    ViewExtender
} from "@app-global";
import {FeedbackQueryOptions, FeedbackRow, SupportStats} from "../domains/feedback.domain";
import {FeedbackMessageCell} from "../grid-cells/ticket-cells";
import {takeUntilDestroyed} from "@angular/core/rxjs-interop";
import {FeedbackGridService} from "../services/feedback.service";
import {ServiceRequestAPIResolver} from "../services/api.resolver";

/** Feedback: ratings and comments per page, reviewed and marked planned or done. */
@Component({standalone: false, templateUrl: './templates/support-feedback.html'})
export class OrgFeedbackView extends ViewExtender<FeedbackRow> implements OnInit {
    override coreState = new FeedbackQueryOptions();
private readonly destroyRef = inject(DestroyRef);
    readonly statuses = ['New', 'Reviewed', 'Planned', 'Done', 'Dismissed'];
    stats: SupportStats | null = null;
    editing: {row: FeedbackRow; status: string; note: string} | null = null;
    saving = false;
    editError: string | null = null;

    constructor(public override service: FeedbackGridService, public override activatedRoute: ActivatedRoute,
        private api: ServiceRequestAPIResolver, private events: OrgAdminGridEvents, private alerts: AlertService) {
        super(activatedRoute, service);
        this.gridOptions.header = {...this.gridOptions.header, add: false, edit: true, delete: false};
        this.gridOptions.columnDefs = [
            {headerName: 'Feedback', field: 'message', cellTemplate: FeedbackMessageCell},
            {headerName: 'Area', field: 'module'},
            {headerName: 'From', field: 'userName'},
            {headerName: 'Status', field: 'status'},
            {headerName: 'When', field: 'createdAt', cellTemplate: FullDateFormatCell}
        ];
    }

    get errorText() { return this.errorMsg ? errorMessageOf(this.errorMsg, 'The feedback could not be loaded.') : null; }

    ngOnInit() {
        this.api.supportStats().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({next: s => this.stats = s, error: () => {}});
        this.events.actions$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(a => { if (a.action === 'open') { this.actionCb(a.row); } });
        this.populateGrid();
    }

    applyFilter() {
        this.coreState.skip = 0;
        this.coreState.page = 1;
        this.populateGrid();
    }

    actionCb(row: FeedbackRow) {
        this.editError = null;
        this.editing = {row, status: row.status === 'New' ? 'Reviewed' : row.status, note: row.reviewNote ?? ''};
    }

    save() {
        const e = this.editing;
        if (!e) { return; }
        this.saving = true;
        this.api.reviewFeedback(e.row.id, e.status, e.note.trim() || null).pipe(finalize(() => this.saving = false), takeUntilDestroyed(this.destroyRef)).subscribe({
            next: () => { this.alerts.showMessage('Saved', 'Feedback updated.', MessageSeverity.success); this.editing = null; this.populateGrid(); },
            error: err => this.editError = errorMessageOf(err, 'The feedback could not be updated.')
        });
    }
}
