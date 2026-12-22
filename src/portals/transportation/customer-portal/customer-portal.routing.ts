import {Routes} from '@angular/router';
import {MainLayout} from "./layout/layout";
import {DashboardView} from "./views/dashboard/main";
import {BookingsView} from "./views/bookings/main";
import {ExploreView} from "./views/explore/explore.view";
import {AccountView} from "./views/account/account.view";

export const CUSTOMER_Routes: Routes = [
  {
    path: '', component: MainLayout,
    children: [
      { path: '', pathMatch: 'full', redirectTo:'dashboard' },
      { path: 'dashboard', component: DashboardView, data: { title: 'Dashboard', header:'Dashboard' } },
      { path: 'explore', component: ExploreView, data: { title: 'Explore', header:'Explore' } },
      { path: 'bookings', component: BookingsView, data: { title: 'My Bookings', header:'My Bookings' } },
      { path: 'account', component: AccountView, data: { title: 'My Account', header:'My Account' } },
    ]
  }
];
