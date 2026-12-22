import {NgModule} from "@angular/core";
import {CommonModule} from "@angular/common";
import {DriverPlanManageView} from "./views/driver-plan-manage.view";
import {VehiclePlanManageView} from "./views/vehicle-plan-manage.view";
import {PAYOUT_PLAN_VIEWS} from "./payout-plan.routing";
import {GlobalModule} from "@app-global";
import {PAYOUT_PLAN_SERVICE} from "./services";
import {PLAN_COMPONENT} from "./components";
import {ReactiveFormsModule} from "@angular/forms";

@NgModule({
    imports: [
        CommonModule, ReactiveFormsModule,
        GlobalModule
    ],
    providers: [PAYOUT_PLAN_SERVICE],
    declarations: [PAYOUT_PLAN_VIEWS, PLAN_COMPONENT],
    exports: [DriverPlanManageView, VehiclePlanManageView]
})
export class PayoutPlanModule{}
