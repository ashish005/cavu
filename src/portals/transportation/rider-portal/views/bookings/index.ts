import {NgModule} from '@angular/core';
import {CommonModule} from "@angular/common";
import {FormsModule} from "@angular/forms";
import {RouterModule} from "@angular/router";
import {BookingsView} from "./bookings.view";
import {GlobalModule} from "@app-global";

export const BOOKINGS_Routes: any = [
  { path: 'bookings', component: BookingsView, data: { title: 'Bookings', header:'Bookings' } }
];

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(BOOKINGS_Routes),
    GlobalModule
  ],
  providers: [],
  declarations: [BookingsView],    exports: [BookingsView]
})

export class BookingsModule{}