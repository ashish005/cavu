import {CommonModule} from "@angular/common";
import {NgModule} from "@angular/core";
import {RouterModule} from "@angular/router";
import {RiderTripsView} from "./trips.view";
import {GlobalModule} from "@app-global";
import {BookingsModule} from "../bookings";
import {BookingsView} from "../bookings/bookings.view";
import {RentalsModule} from "../rentals";
import {RentalsView} from "../rentals/rentals.view";
import {PaymentsModule} from "../payments";
import {PaymentsView} from "../payments/payments.view";
import {DamagesModule} from "../damages";
import {DamagesView} from "../damages/damages.view";

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild([
      {
        path: '', component: RiderTripsView, data: { title: 'My Trips', header: 'My Trips' },
        children: [
          { path: '', pathMatch: 'full', redirectTo: 'bookings' },
          { path: 'bookings', component: BookingsView, data: { title: 'My Bookings', header: 'My Bookings' } },
          { path: 'rentals', component: RentalsView, data: { title: 'My Rentals', header: 'My Rentals' } },
          { path: 'payments', component: PaymentsView, data: { title: 'Payments', header: 'Payments' } },
          { path: 'damages', component: DamagesView, data: { title: 'Damages', header: 'Damages' } }
        ]
      }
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
