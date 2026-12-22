import {NgModule} from '@angular/core';
import {CommonModule} from "@angular/common";
import {FormsModule} from "@angular/forms";
import {RouterModule} from "@angular/router";
import {DocumentsView} from "./documents.view";
import {GlobalModule} from "@app-global";

export const DOCUMENTS_Routes: any = [
  { path: 'documents', component: DocumentsView, data: { title: 'Documents', header:'My Documents' } }
];

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(DOCUMENTS_Routes),
    GlobalModule
  ],
  providers: [],
  declarations: [DocumentsView],    exports: [DocumentsView]
})

export class DocumentsModule{}