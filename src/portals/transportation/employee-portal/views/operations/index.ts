import {CommonModule} from "@angular/common";
import {NgModule} from "@angular/core";
import {RouterModule} from "@angular/router";
import {OperationsView} from "./operations.view";
import {GlobalModule} from "@app-global";
import {AgreementsModule} from "../agreements";
import {KycModule} from "../kyc";
import {DispatchModule} from "../dispatch";

@NgModule({
    imports: [
        CommonModule,
        RouterModule.forChild([
            { path: '', component: OperationsView, data: { title: 'Operations', header: 'Operations' } }
        ]),
        GlobalModule,
        AgreementsModule,
        KycModule,
        DispatchModule
    ],
    declarations: [OperationsView]
})
export class OperationsModule {}
