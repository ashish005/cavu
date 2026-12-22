import {Routes} from '@angular/router';
import {MainLayout} from "./layout/layout";
import {DashboardView} from "./views/dashboard/main";
import {ADMIN_SETUP_ROUES, AppPermissionService} from "@app-global";
import {CoreCommonModuleRoutes, PortalCommonModuleRoutes} from "@app-core-module";

export const EMPLOYEE_Routes: Routes = [
  {
    path: '', component: MainLayout,
    //resolve: {permissions: AppPermissionService},
    children: [
        { path: '', pathMatch: 'full', redirectTo:'dashboard' },
        { path: 'dashboard', component: DashboardView, data: { title: 'Dashboard', header:'Dashboard' } },
        {
            path: 'fleet',
            data: { title: 'Fleet', header: 'Fleet' },
            loadChildren: () => import('portals/transportation/employee-portal/views/fleet').then(m => m.FleetModule)
        },
        {
            path: 'finance',
            data: { title: 'Finance', header: 'Finance' },
            loadChildren: () => import('portals/transportation/employee-portal/views/finance').then(m => m.FinanceModule)
        },
        {
            path: 'operations',
            data: { translatePath: 'modules.project.sub_module' },
            loadChildren: () => import('portals/transportation/employee-portal/views/operations').then(m => m.OperationsModule)
        },
        {
            path: 'master-data',
            data: { translatePath: 'modules.project.sub_module' },
            loadChildren: () => import('portals/transportation/employee-portal/views/master').then(m => m.MasterDataModule)
        },
        // legacy paths — keep old bookmarks/links working
        {
            path: 'vehicle',
            loadChildren: () => import('portals/transportation/employee-portal/views/fleet').then(m => m.FleetModule)
        },
        {
            path: 'driver',
            loadChildren: () => import('portals/transportation/employee-portal/views/fleet').then(m => m.FleetModule)
        },
        {
            path: 'contractor',
            loadChildren: () => import('portals/transportation/employee-portal/views/fleet').then(m => m.FleetModule)
        },
        {
            path: 'booking',
            loadChildren: () => import('portals/transportation/employee-portal/views/operations').then(m => m.OperationsModule)
        },
        {
            path: 'payout-plan',
            loadChildren: () => import('portals/transportation/employee-portal/views/finance').then(m => m.FinanceModule)
        },
        ...PortalCommonModuleRoutes,
        ...CoreCommonModuleRoutes
    ]
  },
  ...ADMIN_SETUP_ROUES
];
