import {NgModule} from "@angular/core";
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {CommonModule} from "@angular/common";
import {RouterModule} from "@angular/router";
import {BusinessAPIResolver, GlobalModule} from "@app-global";
import {TrialBusinessView} from "./views/trial.view";

@NgModule({
    imports: [
        CommonModule, ReactiveFormsModule, GlobalModule,
        RouterModule.forChild([
            {
                path: '', resolve: { items: BusinessAPIResolver },
                children: [
                    { path: '', pathMatch: 'full', redirectTo:'trial' },
                    {path: 'trial', component: TrialBusinessView, data: { title: 'Free Trial - EnRator | Start Your Journey' }},
                ]
            }
        ]),
        GlobalModule
    ],
    providers: [BusinessAPIResolver],
    declarations: [TrialBusinessView]
})
export class OrgTrialModule {}
