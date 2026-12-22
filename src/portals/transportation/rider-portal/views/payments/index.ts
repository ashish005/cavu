import {NgModule} from '@angular/core';
import {CommonModule} from "@angular/common";
import {RouterModule} from "@angular/router";
import {PaymentsView} from "./payments.view";
import {GlobalModule} from "@app-global";

export const PAYMENTS_Routes: any = [
  { path: 'payments', component: PaymentsView, data: { title: 'Payments', header:'My Payments' } }
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(PAYMENTS_Routes),
    GlobalModule
  ],
  providers: [],
  declarations: [PaymentsView],    exports: [PaymentsView]
})

export class PaymentsModule{}