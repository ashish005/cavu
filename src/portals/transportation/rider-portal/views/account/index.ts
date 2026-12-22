import {CommonModule} from "@angular/common";
import {NgModule} from "@angular/core";
import {RouterModule} from "@angular/router";
import {RiderAccountView} from "./account.view";
import {GlobalModule} from "@app-global";
import {ProfileModule} from "../profile";
import {RegistrationModule} from "../registration";

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild([
      { path: '', component: RiderAccountView, data: { title: 'Account', header: 'Account' } }
    ]),
    GlobalModule,
    ProfileModule,
    RegistrationModule
  ],
  declarations: [RiderAccountView]
})
export class RiderAccountModule {}
