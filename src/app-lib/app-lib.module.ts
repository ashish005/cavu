import {NgModule} from "@angular/core";
import {CommonModule, CurrencyPipe, DatePipe} from "@angular/common";
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {GlobalFilterModule} from "./global";

@NgModule({
    imports: [
        CommonModule, FormsModule, ReactiveFormsModule, GlobalFilterModule
    ],
    exports: [ ]
})
export class AppLibModule {}
