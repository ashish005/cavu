import {Routes} from '@angular/router';
import {MainLayout} from "./layout/layout";
import {DashboardView} from "./views/dashboard/main";
import {ProfileView} from "./views/profile/main";
import {BookingsView} from "./views/bookings/main";
import {DocumentsView} from "./views/documents/main";
import {NotificationsView} from "./views/notifications/main";
import {CatalogView} from "./views/catalog/main";
import {HubsView} from "./views/hubs/main";

export const CUSTOMER_Routes: Routes = [
  {
    path: '', component: MainLayout,
    children: [
      { path: '', pathMatch: 'full', redirectTo:'dashboard' },
      { path: 'dashboard', component: DashboardView, data: { title: 'Dashboard', header:'Dashboard' } },
      { path: 'profile', component: ProfileView, data: { title: 'Profile', header:'Profile' } },
      { path: 'bookings', component: BookingsView, data: { title: 'My Bookings', header:'My Bookings' } },
      { path: 'documents', component: DocumentsView, data: { title: 'Documents', header:'Documents' } },
      { path: 'notifications', component: NotificationsView, data: { title: 'Notifications', header:'Notifications' } },
      { path: 'catalog', component: CatalogView, data: { title: 'Vehicle Catalog', header:'Catalog' } },
      { path: 'hubs', component: HubsView, data: { title: 'Service Hubs', header:'Hubs' } },
    ]
  }
];
