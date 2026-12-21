import {Injectable, Injector} from '@angular/core';
import {TmsResourceService} from "@app-global";
import {RentalAgreement, RentalAgreementSerializer} from "../domains/rental-agreement.serializer";

@Injectable()
export class RentalAgreementService extends TmsResourceService<RentalAgreement> {
    constructor(public override injector: Injector) {
        super(injector, 'rental-agreements', new RentalAgreementSerializer());
    }

    // Custom endpoints for rental agreement lifecycle
    createAgreement(data: any) {
        return this.httpClient.post(`${this.viewUrl}`, data, this.requestHeaders);
    }

    activateAgreement(id: number, data: any) {
        return this.httpClient.post(`${this.viewUrl}/${id}/activate`, data, this.requestHeaders);
    }

    completeAgreement(id: number, data: any) {
        return this.httpClient.post(`${this.viewUrl}/${id}/complete`, data, this.requestHeaders);
    }

    terminateAgreement(id: number, data: any) {
        return this.httpClient.post(`${this.viewUrl}/${id}/terminate`, data, this.requestHeaders);
    }

    createRecharge(id: number, data: any) {
        return this.httpClient.post(`${this.viewUrl}/${id}/recharges`, data, this.requestHeaders);
    }

    reportDamage(id: number, data: any) {
        return this.httpClient.post(`${this.viewUrl}/${id}/damages`, data, this.requestHeaders);
    }

    waiveDamage(damageId: number) {
        return this.httpClient.post(`${this.viewUrl}/damages/${damageId}/waive`, {}, this.requestHeaders);
    }
}