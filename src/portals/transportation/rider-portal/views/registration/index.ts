import {NgModule} from '@angular/core';
import {CommonModule} from "@angular/common";
import {ReactiveFormsModule} from "@angular/forms";
import {RouterModule} from "@angular/router";
import {RegistrationView} from "./registration.view";
import {GlobalModule} from "@app-global";

export const REGISTRATION_Routes: any = [
  { path: 'register', component: RegistrationView, data: { title: 'Registration', header:'Register' } }
];

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule.forChild(REGISTRATION_Routes),
    GlobalModule
  ],
  providers: [],
  declarations: [RegistrationView],    exports: [RegistrationView]
})

export class RegistrationModule{}