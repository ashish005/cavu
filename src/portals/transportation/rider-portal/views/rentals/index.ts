import {NgModule} from '@angular/core';
import {CommonModule} from "@angular/common";
import {FormsModule} from "@angular/forms";
import {RentalsView} from "./rentals.view";
import {GlobalModule} from "@app-global";

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    GlobalModule
  ],
  providers: [],
  declarations: [RentalsView],    exports: [RentalsView]
})

export class RentalsModule{}