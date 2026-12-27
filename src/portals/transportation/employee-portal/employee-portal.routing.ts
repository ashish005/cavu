import {Routes} from '@angular/router';
import {DashboardView} from "./views/dashboard/main";
import {ADMIN_SETUP_ROUES, EmployeePortalLayout} from "@app-global";
import {CoreCommonModuleRoutes, PortalCommonModuleRoutes} from "@app-core-module";

export const EMPLOYEE_Routes: Routes = [
  {
    path: '', component: EmployeePortalLayout,
    data: {
      workGroups: [
        {
            key: 'Overview',
            children:[
                { routeTo: ['dashboard'], icon:"fa fa-dashboard", key: 'Dashboard' }
            ]
        },
        {
            key: 'Manage',
            children:[
                { routeTo: ['fleet'], icon:"fa fa-truck", key: 'Fleet' },
                { routeTo: ['operations'], icon:"fa fa-cogs", key: 'Operations' },
                { routeTo: ['finance'], icon:"fa fa-money", key: 'Finance' },
                { routeTo: ['master-data'], icon:"fa fa-database", key: 'Master Data' }
            ]
        }
      ]
    },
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
