import {CommonModule} from "@angular/common";
import {FormsModule} from "@angular/forms";
import {NgModule} from "@angular/core";
import {TripManageView, AssignmentManageView} from "./views/dispatch-manage.view";
import {TripSheetCeComponent} from "./components/trip-sheet-ce.component";
import {AssignmentCeComponent} from "./components/assignment-ce.component";
import {TripSheetService, VehicleAssignmentService, DispatchLookupService} from "./services/dispatch.service";
import {GlobalModule} from "@app-global";

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        GlobalModule
    ],
    providers: [TripSheetService, VehicleAssignmentService, DispatchLookupService],
    declarations: [TripManageView, AssignmentManageView, TripSheetCeComponent, AssignmentCeComponent],
    exports: [TripManageView, AssignmentManageView]
})
export class DispatchModule {}
