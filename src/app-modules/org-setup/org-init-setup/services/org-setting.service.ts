import {Injectable, Injector} from "@angular/core";
import {Observable, catchError, map, retry, timer} from "rxjs";
import {OrgResourceService} from "@app-global";
import {OrgSetting, OrgSettingSerializer} from "../domains/org-setting.serializer";

export interface TenantSeedRequest {
    orgId: string;
    orgBranchId: string;
    applyDemoSeed: boolean;
}

export type SeedStatus = 'Pending' | 'Queued' | 'Processing' | 'Completed' | 'Failed';

export interface BranchSeedStatus {
    orgBranchId: string;
    status: SeedStatus;
    attemptCount: number;
    requestedAt: string | null;
    completedAt: string | null;
    nextAttemptAt: string | null;
    lastError: string | null;
}

export interface OrgSettingUpdateRequest {
    [key: string]: any;
}

export interface OrgConfigSetupRequest {
    languageId: number;
    currencyId: number;
    timeZone: string;
    ofcStartTime: string;
    ofcEndTime: string;
    startWeekDay: number;
    fyStartDay: number;
    fyStartMonth: number;
    dateFormat: string;
    dateSeparator: string;
}

export interface OrgSettingUpdateResponse {
    isSuccess: boolean;
    message?: string;
    data?: any;
}

export interface SeedQueueResponse {
    isSuccess: boolean;
    message?: string;
    data?: {
        orgBranchId: string;
        status: SeedStatus;
        queuedAt: string;
    };
}

export interface SeedStatusResponse {
    isSuccess: boolean;
    message?: string;
    data: BranchSeedStatus;
}

export interface SeedSuccessResponse {
    isSuccess: boolean;
    message?: string;
    data?: {
        orgBranchId: string;
        status: SeedStatus;
        completedAt: string;
    };
}

/**
 * The APIs answer HTTP 200 with `isSuccess: false` on validation failures,
 * so a 200 alone does not mean the call worked.
 */
const ensureSuccess = <T = any>(resp: any): T => {
    if (resp && resp.isSuccess === false) {
        throw {status: 200, error: resp, message: resp.message || 'Request was rejected by the server.'};
    }
    return resp;
};

@Injectable()
export class OrgSettingService extends OrgResourceService<OrgSetting> {
    constructor(public override injector: Injector) {
        // Tenant API (environment.tenantUrl): api/v1/orgSetting
        super(injector, 'v1/orgSetting', new OrgSettingSerializer());
    }

    updateGeneralOrgConfig(unitConfigId: number, data: OrgSettingUpdateRequest): Observable<OrgSettingUpdateResponse> {
        return this.httpClient.patch<OrgSettingUpdateResponse>(`${this.viewUrl}/${unitConfigId}/general`, data, this.requestHeaders).pipe(
            map(ensureSuccess),
            retry({count: 2, delay: (error, retryCount) => timer(retryCount * 1000)}),
            catchError(error => this.handleError(error, () => this.updateGeneralOrgConfig(unitConfigId, data)))
        );
    }

    updateUnitConfigSetup(unitConfigId: number, data: OrgConfigSetupRequest): Observable<OrgSettingUpdateResponse> {
        return this.httpClient.patch<OrgSettingUpdateResponse>(`${this.viewUrl}/${unitConfigId}/setup`, data, this.requestHeaders).pipe(
            map(ensureSuccess),
            retry({count: 2, delay: (error, retryCount) => timer(retryCount * 1000)}),
            catchError(error => this.handleError(error, () => this.updateUnitConfigSetup(unitConfigId, data)))
        );
    }

    /** Queues the branch for seeding; the worker applies it asynchronously. */
    queueTenantSeed(req: TenantSeedRequest): Observable<SeedQueueResponse> {
        return this.httpClient.post<SeedQueueResponse>(`${this.appSetupService.sectorAPIUrl}/v1/seed/tenant`, req, this.requestHeaders).pipe(
            map(ensureSuccess),
            retry({count: 2, delay: (error, retryCount) => timer(retryCount * 1000)}),
            catchError(error => this.handleError(error, () => this.queueTenantSeed(req)))
        );
    }

    /** Current seed state of a branch, as written by the API and the seed worker. */
    getSeedStatus(orgBranchId: string): Observable<BranchSeedStatus> {
        return this.httpClient.get<SeedStatusResponse>(`${this.appSetupService.sectorAPIUrl}/v1/seed/${orgBranchId}/status`, this.requestHeaders).pipe(
            map(ensureSuccess),
            map((r: SeedStatusResponse) => r.data),
            retry({count: 3, delay: (error, retryCount) => timer(retryCount * 2000)}),
            catchError(error => this.handleError(error, () => this.getSeedStatus(orgBranchId)))
        );
    }

    /**
     * Marks the branch seed as Completed. Only call this when seeding was skipped: the worker
     * only picks up `Pending` branches, so calling it after queueing would cancel the seed.
     */
    markSeedSuccess(orgBranchId: string): Observable<SeedSuccessResponse> {
        return this.httpClient.put<SeedSuccessResponse>(`${this.appSetupService.sectorAPIUrl}/v1/seed/success`, {orgBranchId}, this.requestHeaders).pipe(
            map(ensureSuccess),
            retry({count: 2, delay: (error, retryCount) => timer(retryCount * 1000)}),
            catchError(error => this.handleError(error, () => this.markSeedSuccess(orgBranchId)))
        );
    }
}

export const errorMessageOf = (error: any, fallback: string): string =>
    error?.error?.message || error?.error?.Message || error?.message || fallback;
