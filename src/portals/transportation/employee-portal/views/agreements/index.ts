import {CommonModule} from "@angular/common";
import {FormsModule} from "@angular/forms";
import {NgModule} from "@angular/core";
import {AgreementManageView} from "./views/agreement-manage.view";
import {PaymentManageView} from "./views/payment-manage.view";
import {AgreementCeComponent} from "./components/agreement-ce.component";
import {PaymentRecordCeComponent} from "./components/payment-record-ce.component";
import {AgreementService, AgreementLookupService, RentalPaymentService} from "./services/agreement.service";
import {GlobalModule} from "@app-global";

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        GlobalModule
    ],
    providers: [AgreementService, AgreementLookupService, RentalPaymentService],
    declarations: [AgreementManageView, PaymentManageView, AgreementCeComponent, PaymentRecordCeComponent],
    exports: [AgreementManageView, PaymentManageView]
})
export class AgreementsModule {}
