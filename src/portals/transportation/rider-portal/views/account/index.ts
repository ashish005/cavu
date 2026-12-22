import {CommonModule} from "@angular/common";
import {NgModule} from "@angular/core";
import {RouterModule} from "@angular/router";
import {RiderAccountView} from "./account.view";
import {GlobalModule} from "@app-global";
import {ProfileModule} from "../profile";
import {ProfileView} from "../profile/profile.view";
import {RegistrationModule} from "../registration";
import {RegistrationView} from "../registration/registration.view";

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild([
      {
        path: '', component: RiderAccountView, data: { title: 'Account', header: 'Account' },
        children: [
          { path: '', pathMatch: 'full', redirectTo: 'profile' },
          { path: 'profile', component: ProfileView, data: { title: 'Profile', header: 'Profile' } },
          { path: 'registration', component: RegistrationView, data: { title: 'Registration', header: 'Registration' } }
        ]
      }
    ]),
    GlobalModule,
    ProfileModule,
    RegistrationModule
  ],
  declarations: [RiderAccountView]
})
export class RiderAccountModule {}
