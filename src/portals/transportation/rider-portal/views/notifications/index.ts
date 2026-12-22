import {NgModule} from '@angular/core';
import {CommonModule} from "@angular/common";
import {RouterModule} from "@angular/router";
import {NotificationsView} from "./notifications.view";
import {GlobalModule} from "@app-global";

export const NOTIFICATIONS_Routes: any = [
  { path: 'notifications', component: NotificationsView, data: { title: 'Notifications', header:'Notifications' } }
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(NOTIFICATIONS_Routes),
    GlobalModule
  ],
  providers: [],
  declarations: [NotificationsView],    exports: [NotificationsView]
})

export class NotificationsModule{}