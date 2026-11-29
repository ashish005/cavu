import {CoreResource, CoreQueryOptions, readOnlySerializer} from "@app-global";

/** Row of `GET v1/support/feedback`. */
export class FeedbackRow extends CoreResource {
    declare kind: string;
    declare rating: number | null;
    declare message: string | null;
    declare userName: string | null;
    declare module: string | null;
    declare pageUrl: string | null;
    declare status: 'New' | 'Reviewed' | 'Planned' | 'Done' | 'Dismissed';
    declare reviewNote: string | null;
    declare createdAt: string;
    constructor(json: any = {}) { super(); Object.assign(this, json); }
    get stars(): string { return this.rating ? '★'.repeat(this.rating) + '☆'.repeat(5 - this.rating) : '—'; }
}
export const FEEDBACK_SERIALIZER = readOnlySerializer(FeedbackRow);

export class FeedbackQueryOptions extends CoreQueryOptions {
    search: string | null = null;
    status: string | null = null;
    kind: string | null = null;
    maxRating: number | null = null;
    module: string | null = null;
    override toQueryString() {
        return super.getParamByObject({search: this.search, status: this.status, kind: this.kind, maxRating: this.maxRating, module: this.module});
    }
}

export interface CountByKey { key: string; count: number; }
export interface SupportStats {
    open: number; overdue: number; unassigned: number; criticalOpen: number; createdLast7Days: number; resolvedLast7Days: number;
    avgFirstResponseHours: number | null; avgResolutionHours: number | null; avgRating: number | null;
    openBySeverity: CountByKey[]; openByModule: CountByKey[];
    recurring: {fingerprint: string; subject: string; module: string | null; reports: number; open: number; lastReportedAt: string}[];
    feedback: {last30Days: number; avgRating: number | null; unreviewed: number; byRating: CountByKey[]; lowestModules: {module: string; avgRating: number; count: number}[]};
}
