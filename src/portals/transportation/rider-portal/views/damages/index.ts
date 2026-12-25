import {NgModule} from '@angular/core';
import {CommonModule} from "@angular/common";
import {FormsModule} from "@angular/forms";
import {DamagesView} from "./damages.view";
import {ReportDamageCeComponent} from "./components/report-damage-ce.component";
import {GlobalModule} from "@app-global";

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    GlobalModule,
  ],
  providers: [],
  declarations: [DamagesView, ReportDamageCeComponent],    exports: [DamagesView]
})

export class DamagesModule{}