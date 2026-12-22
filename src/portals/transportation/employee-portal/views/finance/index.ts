import {CommonModule} from "@angular/common";
import {NgModule} from "@angular/core";
import {RouterModule} from "@angular/router";
import {FinanceView} from "./finance.view";
import {GlobalModule} from "@app-global";
import {PayoutPlanModule} from "../payout-plan";
import {DriverPlanManageView} from "../payout-plan/views/driver-plan-manage.view";
import {VehiclePlanManageView} from "../payout-plan/views/vehicle-plan-manage.view";
import {DriverModule} from "../driver";
import {DriverPayoutManageView} from "../driver/views/driver-payout-manage.view";
import {DriverPaymentManageView} from "../driver/views/driver-payment-manage.view";
import {VehicleModule} from "../vehicle";
import {VehiclePayoutManageView} from "../vehicle/views/payout-manage.view";
import {ContractorModule} from "../contractor";
import {ContractorPaymentManageView} from "../contractor/views/payment-manage.view";

@NgModule({
    imports: [
        CommonModule,
        RouterModule.forChild([
            {
                path: '', component: FinanceView, data: { title: 'Finance', header: 'Finance' },
                children: [
                    { path: '', pathMatch: 'full', redirectTo: 'driver-plans' },
                    { path: 'driver-plans', component: DriverPlanManageView, data: { title: 'Driver Plans', header: 'Driver Plans' } },
                    { path: 'vehicle-plans', component: VehiclePlanManageView, data: { title: 'Vehicle Plans', header: 'Vehicle Plans' } },
                    { path: 'driver-payouts', component: DriverPayoutManageView, data: { title: 'Driver Payouts', header: 'Driver Payouts' } },
                    { path: 'vehicle-payouts', component: VehiclePayoutManageView, data: { title: 'Vehicle Payouts', header: 'Vehicle Payouts' } },
                    { path: 'driver-payments', component: DriverPaymentManageView, data: { title: 'Driver Payments', header: 'Driver Payments' } },
                    { path: 'contractor-payments', component: ContractorPaymentManageView, data: { title: 'Contractor Payments', header: 'Contractor Payments' } }
                ]
            }
        ]),
        GlobalModule,
        PayoutPlanModule,
        DriverModule,
        VehicleModule,
        ContractorModule
    ],
    declarations: [FinanceView]
})
export class FinanceModule {}
