import {CommonModule} from "@angular/common";
import {NgModule} from "@angular/core";
import {RouterModule} from "@angular/router";
import {RiderUpdatesView} from "./updates.view";
import {GlobalModule} from "@app-global";
import {NotificationsModule} from "../notifications";
import {NotificationsView} from "../notifications/notifications.view";
import {ActivityModule} from "../activity";
import {ActivityView} from "../activity/activity.view";
import {DocumentsModule} from "../documents";
import {DocumentsView} from "../documents/documents.view";

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild([
      {
        path: '', component: RiderUpdatesView, data: { title: 'Alerts & Activity', header: 'Alerts & Activity' },
        children: [
          { path: '', pathMatch: 'full', redirectTo: 'notifications' },
          { path: 'notifications', component: NotificationsView, data: { title: 'Notifications', header: 'Notifications' } },
          { path: 'activity', component: ActivityView, data: { title: 'Activity', header: 'Activity' } },
          { path: 'documents', component: DocumentsView, data: { title: 'Documents', header: 'Documents' } }
        ]
      }
    ]),
    GlobalModule,
    NotificationsModule,
    ActivityModule,
    DocumentsModule
  ],
  declarations: [RiderUpdatesView]
})
export class RiderUpdatesModule {}
