import {NgModule} from "@angular/core";
import {CommonModule} from "@angular/common";
import {RouterModule} from "@angular/router";
import {BusinessAPIResolver, GlobalModule} from "@app-global";
import {BusinessManageView} from "./views/business-manage.view";
import {BUSINESS_COMPONENT} from "./components";
import {BUSINESS_SERVICES} from "./services";
import {ReactiveFormsModule} from "@angular/forms";

@NgModule({
    imports: [
        CommonModule, ReactiveFormsModule, GlobalModule,
        RouterModule.forChild([
            {
                path: '', resolve: { items: BusinessAPIResolver },
                children: [
                    { path: '', pathMatch: 'full', redirectTo:'list' },
                    { path: 'list', component: BusinessManageView }
                ]
            }
        ]),
        GlobalModule
    ],
    providers: [ BUSINESS_SERVICES ],
    declarations: [BusinessManageView, ...BUSINESS_COMPONENT]
})
export class BusinessModule {}
