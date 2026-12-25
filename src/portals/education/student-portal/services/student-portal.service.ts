import { EduResourceService } from "@app-global";
import {Injectable, Injector} from "@angular/core";

@Injectable()
export class StudentFeeService {
    constructor(public override injector: Injector) { }

    getChallans() {
        return this.injector.get(EduResourceService).get(`edu/students/me/challans`);
    }

    getChallan(id: number) {
        return this.injector.get(EduResourceService).get(`edu/students/me/challans/${id}`);
    }

    getReceipts() {
        return this.injector.get(EduResourceService).get(`edu/students/me/receipts`);
    }

    getFeeSchedules() {
        return this.injector.get(EduResourceService).get(`edu/students/me/fee-schedules`);
    }

    getFeeReminders() {
        return this.injector.get(EduResourceService).get(`edu/students/me/fee-reminders`);
    }

    createReceipt(challanId: number, data: any) {
        return this.injector.get(EduResourceService).post(`edu/students/me/challans/${challanId}/receipts`, data);
    }
}

@Injectable()
export class StudentTransportService {
    constructor(public override injector: Injector) { }

    getTransport() {
        return this.injector.get(EduResourceService).get(`edu/students/me/transport`);
    }
}

@Injectable()
export class StudentAcademicsService {
    constructor(public override injector: Injector) { }

    getAcademics() {
        return this.injector.get(EduResourceService).get(`edu/students/me/academics`);
    }
}

@Injectable()
export class StudentNoticeService {
    constructor(public override injector: Injector) { }

    getNotices() {
        return this.injector.get(EduResourceService).get(`edu/students/me/notices`);
    }
}
