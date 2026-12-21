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
        path: 'registration',
        loadChildren: () => import('./views/registration').then(m => m.RegistrationModule)
      },
      {
        path: 'profile',
        loadChildren: () => import('./views/profile').then(m => m.ProfileModule)
      },
      {
        path: 'bookings',
        loadChildren: () => import('./views/bookings').then(m => m.BookingsModule)
      },
      {
        path: 'rentals',
        loadChildren: () => import('./views/rentals').then(m => m.RentalsModule)
      },
      {
        path: 'payments',
        loadChildren: () => import('./views/payments').then(m => m.PaymentsModule)
      },
      {
        path: 'damages',
        loadChildren: () => import('./views/damages').then(m => m.DamagesModule)
      },
      {
        path: 'documents',
        loadChildren: () => import('./views/documents').then(m => m.DocumentsModule)
      },
      {
        path: 'notifications',
        loadChildren: () => import('./views/notifications').then(m => m.NotificationsModule)
      },
    ]
  }
];