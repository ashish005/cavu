import {CommonModule} from "@angular/common";
import {NgModule} from "@angular/core";
import {RouterModule} from "@angular/router";
import {OperationsView} from "./operations.view";
import {GlobalModule} from "@app-global";
import {AgreementsModule} from "../agreements";
import {AgreementManageView} from "../agreements/views/agreement-manage.view";
import {PaymentManageView} from "../agreements/views/payment-manage.view";
import {KycModule} from "../kyc";
import {KycManageView} from "../kyc/views/kyc-manage.view";
import {DispatchModule} from "../dispatch";
import {TripManageView, AssignmentManageView} from "../dispatch/views/dispatch-manage.view";
import {TrackerModule} from "../booking";
import {BookingRcptManageView} from "../booking/views/booking-rcpt-manage.view";
import {TrackerManageView} from "../booking/views/tracker-manage.view";

@NgModule({
    imports: [
        CommonModule,
        GlobalModule,
        AgreementsModule,
        KycModule,
        DispatchModule,
        TrackerModule,
        RouterModule.forChild([
            {
                path: '', component: OperationsView, data: { title: 'Operations', header: 'Operations' },
                children: [
                    { path: '', pathMatch: 'full', redirectTo: 'agreements' },
                    { path: 'agreements', component: AgreementManageView, data: { title: 'Agreements', header: 'Agreements' } },
                    { path: 'payments', component: PaymentManageView, data: { title: 'Payments', header: 'Payments' } },
                    { path: 'kyc', component: KycManageView, data: { title: 'KYC Review', header: 'KYC Review' } },
                    { path: 'queue', redirectTo: 'kyc' },
                    { path: 'trips', component: TripManageView, data: { title: 'Trips', header: 'Trips' } },
                    { path: 'assignments', component: AssignmentManageView, data: { title: 'Assignments', header: 'Assignments' } },
                    { path: 'list', redirectTo: 'trips' },
                    { path: 'receipts', component: BookingRcptManageView, data: { title: 'Receipts', header: 'Receipts' } },
                    { path: 'tracker', component: TrackerManageView, data: { title: 'Tracker', header: 'Tracker' } }
                ]
            }
        ])
    ],
    declarations: [OperationsView]
})
export class OperationsModule {}
