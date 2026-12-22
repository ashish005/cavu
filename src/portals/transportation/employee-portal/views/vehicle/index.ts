import {CommonModule} from "@angular/common";
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {NgModule} from "@angular/core";
import {VehicleAPIResolver} from "./services/api.resolver";
import {VehiclePayoutService, VehicleService} from "./services/vehicle.service";
import {VehicleManageView} from "./views/vehicle-manage.view";
import {VEHICLE_GRID_COLUMN_CELL_COMPONENTS} from "./grid-cells";
import {VehiclePayoutManageView} from "./views/payout-manage.view";
import {VEHICLE_COMPONENTS} from "./components";
import {VehicleInspectionView} from "./views/vehicle-inspection.view";
import {VehicleInspectionScheduleService, VehicleInspectionService} from "./services/vehicle-inspection.service";
import {GlobalModule} from "@app-global";

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        GlobalModule
    ],
    providers: [
        VehicleAPIResolver, VehicleService, VehiclePayoutService, VehicleInspectionService, VehicleInspectionScheduleService
    ],
    declarations: [VehicleManageView, VehiclePayoutManageView, VehicleInspectionView, VEHICLE_GRID_COLUMN_CELL_COMPONENTS, VEHICLE_COMPONENTS],
    exports: [VehicleManageView, VehiclePayoutManageView, VehicleInspectionView]
})
export class VehicleModule {}
