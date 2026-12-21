import {Injectable, Injector} from '@angular/core';
import {TmsResourceService} from "@app-global";
import {TripSheet, TripSheetSerializer} from "../domains/trip-sheet.serializer";

@Injectable()
export class TripSheetService extends TmsResourceService<TripSheet> {
    constructor(public override injector: Injector) {
        super(injector, 'trip-sheets', new TripSheetSerializer());
    }

    // Custom endpoints
    startTrip(data: any) {
        return this.httpClient.post(`${this.viewUrl}/start`, data, this.requestHeaders);
    }

    completeTrip(id: number, data: any) {
        return this.httpClient.post(`${this.viewUrl}/${id}/complete`, data, this.requestHeaders);
    }

    approveLine(lineId: number) {
        return this.httpClient.post(`${this.viewUrl}/lines/${lineId}/approve`, {}, this.requestHeaders);
    }

    rejectLine(lineId: number) {
        return this.httpClient.post(`${this.viewUrl}/lines/${lineId}/reject`, {}, this.requestHeaders);
    }
}