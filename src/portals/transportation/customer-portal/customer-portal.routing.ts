import {Routes} from '@angular/router';
import {MainLayout} from "./layout/layout";
import {DashboardView} from "./views/dashboard/main";
import {ExploreView} from "./views/explore/explore.view";
import {AccountView} from "./views/account/account.view";
import {CustomerTripsView} from "./views/trips/trips.view";
import {CatalogView} from "./views/catalog/main";
import {HubsView} from "./views/hubs/main";
import {BookingsView} from "./views/bookings/main";
import {AgreementsView} from "./views/agreements/agreements.view";
import {PaymentsView} from "./views/payments/payments.view";
import {DamagesView} from "./views/damages/damages.view";
import {ProfileView} from "./views/profile/main";
import {DocumentsView} from "./views/documents/main";
import {ActivityView} from "./views/activity/activity.view";
import {NotificationsView} from "./views/notifications/main";

export const CUSTOMER_Routes: Routes = [
  {
    path: '', component: MainLayout,
    children: [
      { path: '', pathMatch: 'full', redirectTo:'dashboard' },
      { path: 'dashboard', component: DashboardView, data: { title: 'Dashboard', header:'Dashboard' } },
      {
        path: 'explore', component: ExploreView, data: { title: 'Explore', header:'Explore' },
        children: [
          { path: '', pathMatch: 'full', redirectTo: 'catalog' },
          { path: 'catalog', component: CatalogView, data: { title: 'Fleet & Plans', header: 'Fleet & Plans' } },
          { path: 'hubs', component: HubsView, data: { title: 'Service Hubs', header: 'Service Hubs' } }
        ]
      },
      {
        path: 'trips', component: CustomerTripsView, data: { title: 'My Trips', header:'My Trips' },
        children: [
          { path: '', pathMatch: 'full', redirectTo: 'bookings' },
          { path: 'bookings', component: BookingsView, data: { title: 'My Bookings', header: 'My Bookings' } },
          { path: 'agreements', component: AgreementsView, data: { title: 'My Agreements', header: 'My Agreements' } },
          { path: 'payments', component: PaymentsView, data: { title: 'Payments', header: 'Payments' } },
          { path: 'damages', component: DamagesView, data: { title: 'Damages', header: 'Damages' } }
        ]
      },
      { path: 'bookings', redirectTo: 'trips' },
      {
        path: 'account', component: AccountView, data: { title: 'My Account', header:'My Account' },
        children: [
          { path: '', pathMatch: 'full', redirectTo: 'profile' },
          { path: 'profile', component: ProfileView, data: { title: 'Profile', header: 'Profile' } },
          { path: 'documents', component: DocumentsView, data: { title: 'Documents', header: 'Documents' } },
          { path: 'activity', component: ActivityView, data: { title: 'Activity', header: 'Activity' } },
          { path: 'notifications', component: NotificationsView, data: { title: 'Notifications', header: 'Notifications' } }
        ]
      },
    ]
  }
];
