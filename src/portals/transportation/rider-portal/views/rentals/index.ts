import {NgModule} from '@angular/core';
import {CommonModule} from "@angular/common";
import {RouterModule} from "@angular/router";
import {RentalsView} from "./rentals.view";
import {GlobalModule} from "@app-global";

export const RENTALS_Routes: any = [
  { path: 'rentals', component: RentalsView, data: { title: 'Rentals', header:'My Rentals' } }
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(RENTALS_Routes),
    GlobalModule
  ],
  providers: [],
  declarations: [RentalsView],    exports: [RentalsView]
})

export class RentalsModule{}