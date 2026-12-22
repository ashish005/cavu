import {CommonModule} from "@angular/common";
import {FormsModule} from "@angular/forms";
import {NgModule} from "@angular/core";
import {RouterModule} from "@angular/router";
import {AgreementManageView} from "./views/agreement-manage.view";
import {PaymentManageView} from "./views/payment-manage.view";
import {AgreementService, AgreementLookupService, RentalPaymentService} from "./services/agreement.service";
import {GlobalModule} from "@app-global";

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        RouterModule.forChild([
            { path: 'list', pathMatch: 'full', redirectTo: 'agreements' },
            { path: 'agreements', component: AgreementManageView, data: { title: 'Rental Agreements', header: 'Rental Agreements' } },
            { path: 'payments', component: PaymentManageView, data: { title: 'Rental Payments', header: 'Rental Payments' } },
        ]),
        GlobalModule
    ],
    providers: [AgreementService, AgreementLookupService, RentalPaymentService],
    declarations: [AgreementManageView, PaymentManageView],    exports: [AgreementManageView, PaymentManageView]
})
export class AgreementsModule {}
