import {CommonModule} from "@angular/common";
import {FormsModule} from "@angular/forms";
import {NgModule} from "@angular/core";
import {KycManageView} from "./views/kyc-manage.view";
import {KycService} from "./services/kyc.service";
import {GlobalModule} from "@app-global";

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        GlobalModule
    ],
    providers: [KycService],
    declarations: [KycManageView],    exports: [KycManageView]
})
export class KycModule {}
