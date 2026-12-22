import {NgModule} from '@angular/core';
import {CommonModule} from "@angular/common";
import {ReactiveFormsModule} from "@angular/forms";
import {RegistrationView} from "./registration.view";
import {GlobalModule} from "@app-global";

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    GlobalModule
  ],
  providers: [],
  declarations: [RegistrationView],    exports: [RegistrationView]
})

export class RegistrationModule{}