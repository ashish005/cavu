import {NgModule} from '@angular/core';
import {CommonModule} from "@angular/common";
import {FormsModule} from "@angular/forms";
import {NotificationsView} from "./notifications.view";
import {GlobalModule} from "@app-global";

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    GlobalModule
  ],
  providers: [],
  declarations: [NotificationsView],    exports: [NotificationsView]
})

export class NotificationsModule{}