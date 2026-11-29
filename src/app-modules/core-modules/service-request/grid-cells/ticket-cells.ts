import {Component} from "@angular/core";
import {CommonModule} from "@angular/common";
import {DynamicComponent, OrgAdminGridEvents} from "@app-global";

/** Ticket subject with number, type, area and reporter. */
@Component({
    standalone: true,
    imports: [CommonModule],
    template: `
        <a role="button" class="_600" (click)="events.emit('open', context)">{{ context.subject }}</a>
        <span *ngIf="context.fingerprint" class="badge grey ml-1" role="button" title="Show reports of the same failure" (click)="events.emit('similar', context)"><i class="fa fa-clone"></i></span>
        <div class="text-xs text-muted">{{ context.number }} · {{ context.type }}{{ context.module ? ' · ' + context.module : '' }} · {{ context.reporterName }}</div>`
})
export class TicketSubjectCell extends DynamicComponent {
    constructor(public events: OrgAdminGridEvents) { super(); }
}

/** Severity and status badges, with the response target. */
@Component({
    standalone: true,
    imports: [CommonModule],
    template: `
        <span class="badge mr-1" [ngClass]="severityTone[context.severity]">{{ context.severity }}</span>
        <span class="badge" [ngClass]="statusTone[context.status]">{{ statusLabel[context.status] }}</span>
        <div class="text-xs" [class.text-danger]="context.isOverdue" [class.text-muted]="!context.isOverdue">
            {{ context.isOverdue ? 'reply overdue since' : 'reply by' }} {{ context.dueAt | date:'MMM d, h:mm a' }}</div>`
})
export class TicketStatusCell extends DynamicComponent {
    readonly severityTone: Record<string, string> = {Low: 'grey', Normal: 'info', High: 'warn', Critical: 'danger'};
    readonly statusTone: Record<string, string> = {Open: 'info', InProgress: 'primary', WaitingOnReporter: 'warn', Resolved: 'success', Closed: 'grey'};
    readonly statusLabel: Record<string, string> = {Open: 'Open', InProgress: 'In progress', WaitingOnReporter: 'Waiting on reporter', Resolved: 'Resolved', Closed: 'Closed'};
}

/** Feedback rating, kind and message. */
@Component({
    standalone: true,
    imports: [CommonModule],
    template: `
        <a role="button" class="text-warning" (click)="events.emit('open', context)" style="letter-spacing: 1px">{{ context.stars }}</a>
        <span class="badge grey ml-1">{{ context.kind }}</span>
        <div class="text-sm text-truncate" style="max-width: 420px" [title]="context.message || ''">{{ context.message || '(no comment)' }}</div>`
})
export class FeedbackMessageCell extends DynamicComponent {
    constructor(public events: OrgAdminGridEvents) { super(); }
}
