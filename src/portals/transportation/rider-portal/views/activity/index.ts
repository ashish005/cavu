import {NgModule} from '@angular/core';
import {CommonModule} from "@angular/common";
import {RouterModule} from "@angular/router";
import {ActivityView} from "./activity.view";
import {GlobalModule} from "@app-global";

export const ACTIVITY_Routes: any = [
  { path: 'feed', component: ActivityView, data: { title: 'Activity', header:'Activity' } }
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(ACTIVITY_Routes),
    GlobalModule
  ],
  providers: [],
  declarations: [ActivityView],    exports: [ActivityView]
})

export class ActivityModule{}
