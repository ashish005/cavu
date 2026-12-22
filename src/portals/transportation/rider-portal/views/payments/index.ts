import {NgModule} from '@angular/core';
import {CommonModule} from "@angular/common";
import {FormsModule} from "@angular/forms";
import {PaymentsView} from "./payments.view";
import {GlobalModule} from "@app-global";

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    GlobalModule
  ],
  providers: [],
  declarations: [PaymentsView],    exports: [PaymentsView]
})

export class PaymentsModule{}