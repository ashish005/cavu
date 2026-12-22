import {NgModule} from '@angular/core';
import {CommonModule} from "@angular/common";
import {FormsModule} from "@angular/forms";
import {RouterModule} from "@angular/router";
import {DamagesView} from "./damages.view";
import {GlobalModule} from "@app-global";

export const DAMAGES_Routes: any = [
  { path: 'damages', component: DamagesView, data: { title: 'Damages', header:'My Damages' } }
];

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(DAMAGES_Routes),
    GlobalModule
  ],
  providers: [],
  declarations: [DamagesView],    exports: [DamagesView]
})

export class DamagesModule{}