import { NgModule } from '@angular/core';

import {CommonModule} from "@angular/common"
import {RouterModule, ROUTES} from "@angular/router";
import {
  AppSetupService, ORG_SECTOR, PreSetupLayout
} from "@app-global";

export const companyRoutesFactory = (setupService: AppSetupService) => {
  const { sectorMasterType, license }= setupService?.appSetup || { sectorMasterType: null, license: null };
  if(!sectorMasterType) return [];

  if(ORG_SECTOR.COMPANY_SETUP === sectorMasterType){
    return [
      {
        path: '',
        loadChildren: () => import('app-modules/org-setup/trial').then(m => m.OrgTrialModule)
      }
    ];
  }
  if(ORG_SECTOR.ROOT_SETUP_ORG === sectorMasterType){
    return [
      {
        path: '',
        loadChildren: () => import('portals/root-portal/root-portal.module').then(m => m.RootPortalModule)
      }
    ];
  }

  const hasValidSetup = setupService.appSetup.hasValidOrgSetup();
  if (!hasValidSetup) {
    return [
      {
        path: '',
        loadChildren: () => import('app-modules/org-setup/org-init-setup').then(m => m.OrgCoreSetupModule)
      }
    ];
  }
  // Validity is decided by the backend (status, dates and grace days); an expired or suspended license lands on renewal.
  if(!license?.isValidLicense)
  {
    const subscription = () => import('app-modules/admin-modules/org-subscription/index').then(m => m.OrgSubscriptionModule);
    return [
      // Same URLs as when licensed, so links from payment gateways (admin/subscription/payment-return) work either way.
      { path: 'admin/subscription', component: PreSetupLayout, loadChildren: subscription },
      { path: '', component: PreSetupLayout, loadChildren: subscription }
    ];
  }

  return [
    {
      path: '',
      loadChildren: () => import('portals/company/app.router').then(m => m.OrgCompanyModule)
    }
  ];
};

@NgModule({
  imports: [
    CommonModule, RouterModule
  ],
  providers: [
    { provide: ROUTES, useFactory: companyRoutesFactory, multi: true, deps: [ AppSetupService ] }
  ]
})
export class CompanyModule { }
