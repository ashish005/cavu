import {NgModule} from '@angular/core';
import {CommonModule} from "@angular/common";
import {FormsModule} from "@angular/forms";
import {DocumentsView} from "./documents.view";
import {GlobalModule} from "@app-global";

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    GlobalModule
  ],
  providers: [],
  declarations: [DocumentsView],    exports: [DocumentsView]
})

export class DocumentsModule{}