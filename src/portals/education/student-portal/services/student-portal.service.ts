import { EduResourceService } from "@app-global";
import {Injectable, Injector} from "@angular/core";
import {CoreResponse} from "@app-global/services/models/core-resource";
import {map, Observable} from "rxjs";

const passthroughSerializer = {
  fromJson: (json: any) => json,
  toJson: (resource: any) => resource
};

function toCoreResponse(resp: any): CoreResponse<any> {
  return new CoreResponse({
    isSuccess: resp.IsSuccess,
    message: resp.Message,
    data: resp.Data,
    entities: resp.Entities,
    count: resp.Count,
    hasNext: resp.HasNext,
    hasPrevious: resp.HasPrevious
  });
}

@Injectable()
export class StudentFeeService extends EduResourceService<any> {
    constructor(public override injector: Injector) {
        super(injector, 'students/me', passthroughSerializer);
    }

    getChallans(): Observable<CoreResponse<any>> {
        return this.httpClient.get(`${this.viewUrl}/challans`, this.requestHeaders)
            .pipe(map(resp => toCoreResponse(resp)));
    }

    getChallan(id: number): Observable<CoreResponse<any>> {
        return this.httpClient.get(`${this.viewUrl}/challans/${id}`, this.requestHeaders)
            .pipe(map(resp => toCoreResponse(resp)));
    }

    getReceipts(): Observable<CoreResponse<any>> {
        return this.httpClient.get(`${this.viewUrl}/receipts`, this.requestHeaders)
            .pipe(map(resp => toCoreResponse(resp)));
    }

    getFeeSchedules(): Observable<CoreResponse<any>> {
        return this.httpClient.get(`${this.viewUrl}/fee-schedules`, this.requestHeaders)
            .pipe(map(resp => toCoreResponse(resp)));
    }

    getFeeReminders(): Observable<CoreResponse<any>> {
        return this.httpClient.get(`${this.viewUrl}/fee-reminders`, this.requestHeaders)
            .pipe(map(resp => toCoreResponse(resp)));
    }

    createReceipt(challanId: number, data: any): Observable<CoreResponse<any>> {
        return this.httpClient.post(`${this.viewUrl}/challans/${challanId}/receipts`, data, this.requestHeaders)
            .pipe(map(resp => toCoreResponse(resp)));
    }
}

@Injectable()
export class StudentTransportService extends EduResourceService<any> {
    constructor(public override injector: Injector) {
        super(injector, 'students/me', passthroughSerializer);
    }

    getTransport(): Observable<CoreResponse<any>> {
        return this.httpClient.get(`${this.viewUrl}/transport`, this.requestHeaders)
            .pipe(map(resp => toCoreResponse(resp)));
    }
}

@Injectable()
export class StudentAcademicsService extends EduResourceService<any> {
    constructor(public override injector: Injector) {
        super(injector, 'students/me', passthroughSerializer);
    }

    getAcademics(): Observable<CoreResponse<any>> {
        return this.httpClient.get(`${this.viewUrl}/academics`, this.requestHeaders)
            .pipe(map(resp => toCoreResponse(resp)));
    }
}

@Injectable()
export class StudentNoticeService extends EduResourceService<any> {
    constructor(public override injector: Injector) {
        super(injector, 'students/me', passthroughSerializer);
    }

    getNotices(): Observable<CoreResponse<any>> {
        return this.httpClient.get(`${this.viewUrl}/notices`, this.requestHeaders)
            .pipe(map(resp => toCoreResponse(resp)));
    }
}
