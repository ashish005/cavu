import {CommonModule} from "@angular/common";
import {FormsModule} from "@angular/forms";
import {NgModule} from "@angular/core";
import {RouterModule} from "@angular/router";
import {
    ServiceLocationView, RentalPlanView, RentalVehicleModelView, RideBookingTypeView
} from "./views/master-data.view";
import {MasterStudioView} from "./views/master-studio.view";
import {MasterDataCeComponent} from "./components/master-data-ce.component";
import {
    ServiceLocationService, RentalPlanService, RentalVehicleModelService, RideBookingTypeService
} from "./services/master-data.service";
import {GlobalModule} from "@app-global";

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        RouterModule.forChild([
            {
                path: '', component: MasterStudioView, data: { title: 'Master Data', header: 'Master Data' },
                children: [
                    { path: '', pathMatch: 'full', redirectTo: 'locations' },
                    { path: 'locations', component: ServiceLocationView, data: { title: 'Service Locations', header: 'Service Locations' } },
                    { path: 'service-locations', redirectTo: 'locations' },
                    { path: 'plans', component: RentalPlanView, data: { title: 'Rental Plans', header: 'Rental Plans' } },
                    { path: 'rental-plans', redirectTo: 'plans' },
                    { path: 'models', component: RentalVehicleModelView, data: { title: 'Rental Models', header: 'Rental Models' } },
                    { path: 'rental-vehicle-models', redirectTo: 'models' },
                    { path: 'booking-types', component: RideBookingTypeView, data: { title: 'Booking Types', header: 'Booking Types' } },
                    { path: 'ride-booking-types', redirectTo: 'booking-types' }
                ]
            }
        ]),
        GlobalModule
    ],
    providers: [ServiceLocationService, RentalPlanService, RentalVehicleModelService, RideBookingTypeService],
    declarations: [
        MasterStudioView,
        ServiceLocationView, RentalPlanView, RentalVehicleModelView, RideBookingTypeView,
        MasterDataCeComponent
    ],
    exports: [ServiceLocationView, RentalPlanView, RentalVehicleModelView, RideBookingTypeView]
})
export class MasterDataModule {}
