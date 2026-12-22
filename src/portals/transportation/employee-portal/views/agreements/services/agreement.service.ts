import {Injectable, Injector} from '@angular/core';
import {TmsResourceService} from "@app-global";

const passThrough = { fromJson: (j: any) => j, toJson: (m: any) => m };

/** Rental agreement lifecycle + payments against api/rental-agreements & api/rental-payments. */
@Injectable()
export class AgreementService extends TmsResourceService<any> {
    constructor(public override injector: Injector) {
        super(injector, 'rental-agreements', passThrough);
    }

    listAll() {
        return this.httpClient.get<any[]>(this.viewUrl, this.requestHeaders);
    }

    createAgreement(data: any) {
        return this.httpClient.post(this.viewUrl, data, this.requestHeaders);
    }

    activate(id: number, data: any) {
        return this.httpClient.post(`${this.viewUrl}/${id}/activate`, data, this.requestHeaders);
    }

    complete(id: number, data: any) {
        return this.httpClient.post(`${this.viewUrl}/${id}/complete`, data, this.requestHeaders);
    }

    terminate(id: number, reason?: string) {
        return this.httpClient.post(`${this.viewUrl}/${id}/terminate`, { reason }, this.requestHeaders);
    }
}

/** Rental payments list + staff cash settlement. */
@Injectable()
export class RentalPaymentService extends TmsResourceService<any> {
    constructor(public override injector: Injector) {
        super(injector, 'rental-payments', passThrough);
    }

    listAll() {
        return this.httpClient.get<any[]>(this.viewUrl, this.requestHeaders);
    }

    recordCash(id: number) {
        return this.httpClient.post(`${this.viewUrl}/${id}/record-cash`, {}, this.requestHeaders);
    }
}

/** Lookups for agreement create/activate pickers (riders, models, plans, vehicles, locations, drivers). */
@Injectable()
export class AgreementLookupService extends TmsResourceService<any> {
    constructor(public override injector: Injector) {
        super(injector, 'rental-agreements', passThrough);
    }

    riders(search?: string) {
        const q = search ? `?search=${encodeURIComponent(search)}` : '';
        return this.httpClient.get<any[]>(`${this.tmsSectorAPIUrl}/riders${q}`, this.requestHeaders);
    }

    customers(search?: string) {
        const q = search ? `?search=${encodeURIComponent(search)}` : '';
        return this.httpClient.get<any[]>(`${this.tmsSectorAPIUrl}/customers${q}`, this.requestHeaders);
    }

    rentalVehicleModels() { return this.httpClient.get<any>(`${this.tmsSectorAPIUrl}/rental-vehicle-models`, this.requestHeaders); }
    rentalPlans() { return this.httpClient.get<any>(`${this.tmsSectorAPIUrl}/rental-plans`, this.requestHeaders); }
    rentalVehicles() { return this.httpClient.get<any>(`${this.tmsSectorAPIUrl}/rental-vehicles`, this.requestHeaders); }
    serviceLocations() { return this.httpClient.get<any>(`${this.tmsSectorAPIUrl}/service-locations`, this.requestHeaders); }
    drivers() { return this.httpClient.get<any>(`${this.tmsSectorAPIUrl}/driver`, this.requestHeaders); }
}
