import {NgModule} from '@angular/core';
import {CommonModule} from "@angular/common";
import {FormsModule} from "@angular/forms";
import {RouterModule} from "@angular/router";
import {ProfileView} from "./profile.view";
import {GlobalModule} from "@app-global";

export const PROFILE_Routes: any = [
  { path: 'profile', component: ProfileView, data: { title: 'Profile', header:'Profile' } }
];

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(PROFILE_Routes),
    GlobalModule
  ],
  providers: [],
  declarations: [ProfileView],    exports: [ProfileView]
})

export class ProfileModule{}