import {CommonModule} from "@angular/common";
import {FormsModule} from "@angular/forms";
import {NgModule} from "@angular/core";
import {TripManageView, AssignmentManageView, DispatchLookupService} from "./views/dispatch-manage.view";
import {TripSheetService, VehicleAssignmentService} from "./services/dispatch.service";
import {GlobalModule} from "@app-global";

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        GlobalModule
    ],
    providers: [TripSheetService, VehicleAssignmentService, DispatchLookupService],
    declarations: [TripManageView, AssignmentManageView],    exports: [TripManageView, AssignmentManageView]
})
export class DispatchModule {}
