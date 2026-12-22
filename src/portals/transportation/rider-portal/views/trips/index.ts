import {CommonModule} from "@angular/common";
import {NgModule} from "@angular/core";
import {RouterModule} from "@angular/router";
import {RiderTripsView} from "./trips.view";
import {GlobalModule} from "@app-global";
import {BookingsModule} from "../bookings";
import {RentalsModule} from "../rentals";
import {PaymentsModule} from "../payments";
import {DamagesModule} from "../damages";

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild([
      { path: '', component: RiderTripsView, data: { title: 'My Trips', header: 'My Trips' } }
    ]),
    GlobalModule,
    BookingsModule,
    RentalsModule,
    PaymentsModule,
    DamagesModule
  ],
  declarations: [RiderTripsView]
})
export class RiderTripsModule {}
