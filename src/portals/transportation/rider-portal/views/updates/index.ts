import {CommonModule} from "@angular/common";
import {NgModule} from "@angular/core";
import {RouterModule} from "@angular/router";
import {RiderUpdatesView} from "./updates.view";
import {GlobalModule} from "@app-global";
import {NotificationsModule} from "../notifications";
import {ActivityModule} from "../activity";
import {DocumentsModule} from "../documents";

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild([
      { path: '', component: RiderUpdatesView, data: { title: 'Alerts & Activity', header: 'Alerts & Activity' } }
    ]),
    GlobalModule,
    NotificationsModule,
    ActivityModule,
    DocumentsModule
  ],
  declarations: [RiderUpdatesView]
})
export class RiderUpdatesModule {}
