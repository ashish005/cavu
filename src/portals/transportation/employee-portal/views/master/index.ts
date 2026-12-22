import {CommonModule} from "@angular/common";
import {FormsModule} from "@angular/forms";
import {NgModule} from "@angular/core";
import {RouterModule} from "@angular/router";
import {
    ServiceLocationView, RentalPlanView, RentalVehicleModelView, RideBookingTypeView
} from "./views/master-data.view";
import {MasterStudioView} from "./views/master-studio.view";
import {
    ServiceLocationService, RentalPlanService, RentalVehicleModelService, RideBookingTypeService
} from "./services/master-data.service";
import {GlobalModule} from "@app-global";

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        RouterModule.forChild([
            { path: '', component: MasterStudioView, data: { title: 'Master Data', header: 'Master Data' } },
            { path: 'service-locations', component: ServiceLocationView, data: { title: 'Service Locations', header: 'Service Locations' } },
            { path: 'rental-plans', component: RentalPlanView, data: { title: 'Rental Plans', header: 'Rental Plans' } },
            { path: 'rental-vehicle-models', component: RentalVehicleModelView, data: { title: 'Rental Models', header: 'Rental Models' } },
            { path: 'ride-booking-types', component: RideBookingTypeView, data: { title: 'Booking Types', header: 'Booking Types' } },
        ]),
        GlobalModule
    ],
    providers: [ServiceLocationService, RentalPlanService, RentalVehicleModelService, RideBookingTypeService],
    declarations: [
        MasterStudioView,
        ServiceLocationView, RentalPlanView, RentalVehicleModelView, RideBookingTypeView
    ],
    exports: [ServiceLocationView, RentalPlanView, RentalVehicleModelView, RideBookingTypeView]
})
export class MasterDataModule {}
