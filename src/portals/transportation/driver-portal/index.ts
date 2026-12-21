import {NgModule} from '@angular/core';
import {CommonModule} from "@angular/common";
import {RouterModule} from "@angular/router";
import {DRIVER_Routes} from "./driver-portal.routing";
import {DashboardView} from "./views/dashboard/main";
import {GlobalModule} from "@app-global";

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(DRIVER_Routes),
    GlobalModule
  ],
  providers: [ ],
  declarations: [DashboardView]
})

export class TransportationDriverPortal{}
