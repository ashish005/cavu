import {CommonModule} from "@angular/common";
import {FormsModule} from "@angular/forms";
import {NgModule} from "@angular/core";
import {RouterModule} from "@angular/router";
import {KycManageView} from "./views/kyc-manage.view";
import {KycService} from "./services/kyc.service";
import {GlobalModule} from "@app-global";

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        RouterModule.forChild([
            { path: 'queue', component: KycManageView, data: { title: 'KYC Review', header: 'KYC Review' } },
        ]),
        GlobalModule
    ],
    providers: [KycService],
    declarations: [KycManageView],    exports: [KycManageView]
})
export class KycModule {}
