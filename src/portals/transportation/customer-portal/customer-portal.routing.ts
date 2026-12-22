import {Routes} from '@angular/router';
import {MainLayout} from "./layout/layout";
import {DashboardView} from "./views/dashboard/main";
import {ExploreView} from "./views/explore/explore.view";
import {AccountView} from "./views/account/account.view";
import {CustomerTripsView} from "./views/trips/trips.view";

export const CUSTOMER_Routes: Routes = [
  {
    path: '', component: MainLayout,
    children: [
      { path: '', pathMatch: 'full', redirectTo:'dashboard' },
      { path: 'dashboard', component: DashboardView, data: { title: 'Dashboard', header:'Dashboard' } },
      { path: 'explore', component: ExploreView, data: { title: 'Explore', header:'Explore' } },
      { path: 'trips', component: CustomerTripsView, data: { title: 'My Trips', header:'My Trips' } },
      { path: 'bookings', redirectTo: 'trips' },
      { path: 'account', component: AccountView, data: { title: 'My Account', header:'My Account' } },
    ]
  }
];
