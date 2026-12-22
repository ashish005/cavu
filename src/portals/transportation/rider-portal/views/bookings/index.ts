import {NgModule} from '@angular/core';
import {CommonModule} from "@angular/common";
import {FormsModule} from "@angular/forms";
import {BookingsView} from "./bookings.view";
import {GlobalModule} from "@app-global";

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    GlobalModule
  ],
  providers: [],
  declarations: [BookingsView],    exports: [BookingsView]
})

export class BookingsModule{}