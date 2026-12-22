import {Injectable, Injector} from '@angular/core';
import {TmsResourceService} from "@app-global";

const passThrough = { fromJson: (j: any) => j, toJson: (m: any) => m };

/**
 * Generic CRUD service for master-data controllers (CrudController<T>).
 * listAll/createRecord/updateRecord/deleteRecord map to GET/POST/PUT/DELETE api/{endpoint}[/id].
 * Not decorated — only the concrete per-entity subclasses are injectable.
 */
export class MasterDataService extends TmsResourceService<any> {
    constructor(public override injector: Injector, endpoint: string) {
        super(injector, endpoint, passThrough);
    }

    listAll() {
        return this.httpClient.get<any[]>(`${this.viewUrl}?page=1&pageSize=500`, this.requestHeaders);
    }

    createRecord(data: any) {
        return this.httpClient.post(this.viewUrl, data, this.requestHeaders);
    }

    updateRecord(id: any, data: any) {
        return this.httpClient.put(`${this.viewUrl}/${id}`, data, this.requestHeaders);
    }

    deleteRecord(id: any) {
        return this.httpClient.delete(`${this.viewUrl}/${id}`, this.requestHeaders);
    }

    vehicleModels() {
        return this.httpClient.get<any>(`${this.tmsSectorAPIUrl}/vehicle-models`, this.requestHeaders);
    }
}

@Injectable()
export class ServiceLocationService extends MasterDataService {
    constructor(public override injector: Injector) {
        super(injector, 'service-locations');
    }
}

@Injectable()
export class RentalPlanService extends MasterDataService {
    constructor(public override injector: Injector) {
        super(injector, 'rental-plans');
    }
}

@Injectable()
export class RentalVehicleModelService extends MasterDataService {
    constructor(public override injector: Injector) {
        super(injector, 'rental-vehicle-models');
    }
}

@Injectable()
export class RideBookingTypeService extends MasterDataService {
    constructor(public override injector: Injector) {
        super(injector, 'ride-booking-types');
    }
}
