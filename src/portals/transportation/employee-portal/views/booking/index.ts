import {CommonModule} from "@angular/common";
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {NgModule} from "@angular/core";
import {TrackerAPIResolver} from "./services/api.resolver";
import {TrackerManageView} from "./views/tracker-manage.view";
import {TRACKER_GRID_COLUMN_CELL_COMPONENTS} from "./grid-cells";
import {BookingRcptManageView} from "./views/booking-rcpt-manage.view";
import {GlobalModule} from "@app-global";

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        GlobalModule
    ],
    providers: [
        TrackerAPIResolver
    ],
    declarations: [TrackerManageView, BookingRcptManageView, TRACKER_GRID_COLUMN_CELL_COMPONENTS],
    exports: [TrackerManageView, BookingRcptManageView]
})
export class TrackerModule {}
