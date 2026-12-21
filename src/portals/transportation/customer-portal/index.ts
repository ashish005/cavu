import {NgModule} from '@angular/core';
import {CommonModule} from "@angular/common";
import {RouterModule} from "@angular/router";
import {MainLayout} from "./layout/layout";
import {CUSTOMER_Routes} from "./customer-portal.routing";
import {DashboardView} from "./views/dashboard/main";
import {GlobalModule} from "@app-global";

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(CUSTOMER_Routes),
    GlobalModule
  ],
  providers: [],
  declarations: [DashboardView]
})

export class TransportationCustomerPortal{}
