import {Injectable, Injector} from '@angular/core';
import {TmsResourceService} from "@app-global";

const passThrough = { fromJson: (j: any) => j, toJson: (m: any) => m };

/** Staff KYC review: rider directory + per-rider verification documents. */
@Injectable()
export class KycService extends TmsResourceService<any> {
    constructor(public override injector: Injector) {
        super(injector, 'riders', passThrough);
    }

    listAll(search?: string) {
        const q = search ? `?search=${encodeURIComponent(search)}` : '';
        return this.httpClient.get<any[]>(`${this.viewUrl}${q}`, this.requestHeaders);
    }

    verification(riderId: string) {
        return this.httpClient.get<any>(`${this.viewUrl}/${riderId}/verification`, this.requestHeaders);
    }

    verifyDocument(riderId: string, documentId: number) {
        return this.httpClient.post(`${this.viewUrl}/${riderId}/verification/documents/${documentId}/verify`, {}, this.requestHeaders);
    }

    rejectDocument(riderId: string, documentId: number, reason: string) {
        return this.httpClient.post(`${this.viewUrl}/${riderId}/verification/documents/${documentId}/reject`, { reason }, this.requestHeaders);
    }

    setBackgroundCheck(riderId: string, done: boolean) {
        return this.httpClient.post(`${this.viewUrl}/${riderId}/verification/background-check`, { done }, this.requestHeaders);
    }
}
