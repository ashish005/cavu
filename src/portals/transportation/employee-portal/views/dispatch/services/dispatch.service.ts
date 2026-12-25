import {Injectable, Injector} from '@angular/core';
import {TmsResourceService} from "@app-global";

const passThrough = { fromJson: (j: any) => j, toJson: (m: any) => m };

/** Lookups for dispatch pickers (drivers, fleet vehicles, shifts, line heads). */
@Injectable()
export class DispatchLookupService extends TmsResourceService<any> {
    constructor(public override injector: Injector) {
        super(injector, 'trip-sheets', passThrough);
    }

    private fetch(path: string) {
        return this.httpClient.get<any>(`${this.tmsSectorAPIUrl}/${path}`, this.requestHeaders);
    }

    drivers() { return this.fetch('driver'); }
    vehicles() { return this.fetch('vehicle'); }
    shifts() { return this.fetch('transport-shifts'); }
    lineHeads() { return this.fetch('trip-sheet-line-heads'); }
}

/** Trip sheet lifecycle + line approval (api/trip-sheets). */
@Injectable()
export class TripSheetService extends TmsResourceService<any> {
    constructor(public override injector: Injector) {
        super(injector, 'trip-sheets', passThrough);
    }

    listAll() {
        return this.httpClient.get<any[]>(this.viewUrl, this.requestHeaders);
    }

    getTrip(id: number) {
        return this.httpClient.get<any>(`${this.viewUrl}/${id}`, this.requestHeaders);
    }

    start(data: any) {
        return this.httpClient.post(`${this.viewUrl}/start`, data, this.requestHeaders);
    }

    complete(id: number, data: any) {
        return this.httpClient.post(`${this.viewUrl}/${id}/complete`, data, this.requestHeaders);
    }

    approveLine(lineId: number) {
        return this.httpClient.post(`${this.viewUrl}/lines/${lineId}/approve`, {}, this.requestHeaders);
    }

    rejectLine(lineId: number) {
        return this.httpClient.post(`${this.viewUrl}/lines/${lineId}/reject`, {}, this.requestHeaders);
    }
}

/** Driver-vehicle shift assignments (api/vehicle-assignments CRUD). */
@Injectable()
export class VehicleAssignmentService extends TmsResourceService<any> {
    constructor(public override injector: Injector) {
        super(injector, 'vehicle-assignments', passThrough);
    }

    listAll() {
        return this.httpClient.get<any[]>(this.viewUrl, this.requestHeaders);
    }

    createAssignment(data: any) {
        return this.httpClient.post(this.viewUrl, data, this.requestHeaders);
    }
}
