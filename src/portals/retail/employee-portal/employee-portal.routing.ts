import {Routes} from '@angular/router';
import {DashboardView} from "./views/dashboard/main";
import {CoreCommonModuleRoutes, PortalCommonModuleRoutes} from "@app-core-module";
import {ADMIN_SETUP_ROUES, EmployeePortalLayout} from "@app-global";

export const EMPLOYEE_Routes: Routes = [
  {
    path: '', component: EmployeePortalLayout,
    data: {
      workGroups: [
        {
          key: 'Workspace',
          children:[
            { routeTo: ['dashboard'], icon:"fa fa-dashboard", key: 'Dashboard' }
          ]
        }
      ]
    },
    children: [
      { path: '', pathMatch: 'full', redirectTo:'dashboard' },
      { path: 'dashboard', component: DashboardView, data: { title: 'Dashboard', header:'Dashboard' } },
      ...PortalCommonModuleRoutes,
      ...CoreCommonModuleRoutes
    ]
  },
  ...ADMIN_SETUP_ROUES
];
