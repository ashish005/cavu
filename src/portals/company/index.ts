import { NgModule } from '@angular/core';

import {CommonModule} from "@angular/common"
import {RouterModule, ROUTES} from "@angular/router";
import {
  AppSetupService, ORG_SECTOR, PreSetupLayout
} from "@app-global";

export const companyRoutesFactory = (setupService: AppSetupService) => {
  const { sectorMasterType, license }= setupService?.appSetup || { sectorMasterType: null, license: null };
  if(ORG_SECTOR.COMPANY_SETUP === sectorMasterType){
    return [
      {
        path: '',
        loadChildren: () => import('app-modules/org-setup/trial').then(m => m.OrgTrialModule)
      }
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
