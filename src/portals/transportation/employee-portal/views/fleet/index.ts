import {CommonModule} from "@angular/common";
import {NgModule} from "@angular/core";
import {RouterModule} from "@angular/router";
import {FleetView} from "./fleet.view";
import {GlobalModule} from "@app-global";
import {VehicleModule} from "../vehicle";
import {VehicleManageView} from "../vehicle/views/vehicle-manage.view";
import {VehicleInspectionView} from "../vehicle/views/vehicle-inspection.view";
import {DriverModule} from "../driver";
import {DriverManageView} from "../driver/views/driver-manage.view";
import {ContractorModule} from "../contractor";
import {ContractorManageView} from "../contractor/views/manage.view";

@NgModule({
    imports: [
        CommonModule,
        RouterModule.forChild([
            {
                path: '', component: FleetView, data: { title: 'Fleet', header: 'Fleet' },
                children: [
                    { path: '', pathMatch: 'full', redirectTo: 'vehicles' },
                    { path: 'vehicles', component: VehicleManageView, data: { title: 'Vehicles', header: 'Vehicles' } },
                    { path: 'drivers', component: DriverManageView, data: { title: 'Drivers', header: 'Drivers' } },
                    { path: 'contractors', component: ContractorManageView, data: { title: 'Contractors', header: 'Contractors' } },
                    { path: 'inspections', component: VehicleInspectionView, data: { title: 'Inspections', header: 'Inspections' } }
                ]
            }
        ]),
        GlobalModule,
        VehicleModule,
        DriverModule,
        ContractorModule
    ],
    declarations: [FleetView]
})
export class FleetModule {}
