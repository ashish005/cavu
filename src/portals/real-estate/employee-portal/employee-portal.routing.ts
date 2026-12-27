import {Routes} from '@angular/router';
import {DashboardView} from "./views/dashboard/dashboard";
import {CoreCommonModuleRoutes, PortalCommonModuleRoutes} from "@app-core-module";
import {ADMIN_SETUP_ROUES, EmployeePortalLayout} from "@app-global";

export const EMPLOYEE_Routes: Routes = [
  {
    path: '', component: EmployeePortalLayout,
    data: {
      workGroups: [
        {
          key: 'Business',
          children:[
            { routeTo: ['dashboard'], icon:"fa fa-dashboard", key: 'Dashboard' },
            { routeTo: ['project'], icon:"fa fa-briefcase", key: 'Projects' },
            { routeTo: ['product'], icon:"fa fa-cubes", key: 'Services' }
          ]
        }
      ]
    },
    children: [
      {path: '', pathMatch: 'full', redirectTo: 'dashboard'},
      {
        path: 'dashboard',
        component: DashboardView,
        data: {title: 'Dashboard', header: 'Dashboard'}
      },
      { path: 'project', loadChildren: () => import('portals/real-estate/employee-portal/views/project').then(m => m.ProjectModule) },
      { path: 'product1', loadChildren: () => import('portals/real-estate/employee-portal/views/manage-inventory').then(m => m.ManageInventoryModule) },
      {path: 'product', loadChildren: () => import('app-modules/core-modules/product').then(m => m.ProductModule)},
      // { path: 'quotation', loadChildren: () => import('app-modules/manage-invoice').then(m => m.InvoiceManageModule), data: { code:'PERM_QUOTATION', title: 'modules.quotation.title', header: 'modules.quotation.header', icon: 'fa fa-shield', hideSidebar: true, vMasterType: 'QUOTATION' } },
      ...PortalCommonModuleRoutes,
      ...CoreCommonModuleRoutes
    ]
  },
    ...ADMIN_SETUP_ROUES
];

export const EDU_EMPLOYEE_VIEWS = [DashboardView];