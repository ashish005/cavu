import {Routes} from '@angular/router';
import {MainLayout} from "./layout/layout";
import {DashboardView} from "./views/dashboard/main";

export const RIDER_Routes: Routes = [
  {
    path: '', component: MainLayout,
    children: [
      { path: '', pathMatch: 'full', redirectTo:'dashboard' },
      { path: 'dashboard', component: DashboardView, data: { title: 'Dashboard', header:'Dashboard' } },
      {
        path: 'trips',
        loadChildren: () => import('./views/trips').then(m => m.RiderTripsModule)
      },
      {
        path: 'updates',
        loadChildren: () => import('./views/updates').then(m => m.RiderUpdatesModule)
      },
      {
        path: 'account',
        loadChildren: () => import('./views/account').then(m => m.RiderAccountModule)
      },
    ]
  }
];
