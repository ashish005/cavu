import {CoreQueryOptions, CoreResource, readOnlySerializer} from "@app-global";

/** Row of `GET v1/support/tickets?scope=all`. */
export class SupportTicketRow extends CoreResource {
  declare number: string;
  declare type: string;
  declare severity: 'Low' | 'Normal' | 'High' | 'Critical';
  declare status: 'Open' | 'InProgress' | 'WaitingOnReporter' | 'Resolved' | 'Closed';
  declare subject: string;
  declare module: string | null;
  declare reporterName: string;
  declare assigneeName: string | null;
  declare createdAt: string;
  declare dueAt: string;
  declare isOverdue: boolean;
  declare lastActivityAt: string | null;
  declare replies: number;
  declare fingerprint: string | null;
  declare rating: number | null;
  constructor(json: any = {}) { super(); Object.assign(this, json); }
}
export const SUPPORT_TICKET_SERIALIZER = readOnlySerializer(SupportTicketRow);

export class SupportTicketQueryOptions extends CoreQueryOptions {
  search: string | null = null;
  status: string | null = null;
  severity: string | null = null;
  type: string | null = null;
  openOnly = true;
  assignedToMe = false;
  overdue = false;
  fingerprint: string | null = null;
  override toQueryString() {
    return super.getParamByObject({
      scope: 'all', search: this.search, status: this.status, severity: this.severity, type: this.type,
      openOnly: this.openOnly && !this.status ? 'true' : null, assignedToMe: this.assignedToMe ? 'true' : null,
      overdue: this.overdue ? 'true' : null, fingerprint: this.fingerprint
    });
  }
}
