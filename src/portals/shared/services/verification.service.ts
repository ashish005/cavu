import {Injectable, Injector} from '@angular/core';
import {TmsResourceService} from "@app-global";
import {Verification, VerificationSerializer} from "../domains/verification.serializer";

@Injectable()
export class VerificationService extends TmsResourceService<Verification> {
    constructor(public override injector: Injector) {
        super(injector, 'riders', new VerificationSerializer());
    }

    // Custom endpoints for rider verification
    getForRider(riderId: string) {
        return this.httpClient.get(`${this.viewUrl}/${riderId}/verification`, this.requestHeaders);
    }

    listDocuments(riderId: string) {
        return this.httpClient.get(`${this.viewUrl}/${riderId}/verification/documents`, this.requestHeaders);
    }

    verifyDocument(documentId: number) {
        return this.httpClient.post(`${this.viewUrl}/verification/documents/${documentId}/verify`, {}, this.requestHeaders);
    }

    rejectDocument(documentId: number, reason: string) {
        return this.httpClient.post(`${this.viewUrl}/verification/documents/${documentId}/reject`, { reason }, this.requestHeaders);
    }

    setBackgroundCheck(riderId: string, done: boolean) {
        return this.httpClient.post(`${this.viewUrl}/${riderId}/verification/background-check`, { done }, this.requestHeaders);
    }
}