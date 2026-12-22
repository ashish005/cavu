import {CommonModule} from "@angular/common";
import {FormsModule} from "@angular/forms";
import {NgModule} from "@angular/core";
import {RouterModule} from "@angular/router";
import {TripManageView, AssignmentManageView, DispatchLookupService} from "./views/dispatch-manage.view";
import {TripSheetService, VehicleAssignmentService} from "./services/dispatch.service";
import {GlobalModule} from "@app-global";

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        RouterModule.forChild([
            { path: 'list', pathMatch: 'full', redirectTo: 'trips' },
            { path: 'trips', component: TripManageView, data: { title: 'Trip Sheets', header: 'Trip Sheets' } },
            { path: 'assignments', component: AssignmentManageView, data: { title: 'Vehicle Assignments', header: 'Vehicle Assignments' } },
        ]),
        GlobalModule
    ],
    providers: [TripSheetService, VehicleAssignmentService, DispatchLookupService],
    declarations: [TripManageView, AssignmentManageView],    exports: [TripManageView, AssignmentManageView]
})
export class DispatchModule {}
