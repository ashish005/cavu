import {ChangeDetectorRef, Component, NgModule, TemplateRef} from "@angular/core";
import {CommonModule} from "@angular/common";
import {ReactiveFormsModule} from "@angular/forms";
import {ActivatedRoute, Router, RouterModule, Routes} from "@angular/router";
import {GlobalModule} from "@app-global";

@Component({selector:'st-index',
    standalone: false,
    templateUrl: './layout.html',
})
class Layout {
    public actionTemplate: TemplateRef<any> | null = null;
    public pageTitleTemplate: TemplateRef<any> | null = null;
    public navList: Array<any> = [
        {
            isFLatChildren: true, key: 'Integrations',
            children: [
                { routeTo: ['messaging'], icon: 'fa fa-envelope', key: 'Messaging' },
                { routeTo: ['payments'], icon: 'fa fa-credit-card', key: 'Payment gateways' },
                { routeTo: ['webhooks'], icon: 'fa fa-plug', key: 'Webhooks' },
                { routeTo: ['activity'], icon: 'fa fa-history', key: 'Activity' }
            ]
        }
    ];
    constructor(public router: Router, public activatedRoute: ActivatedRoute, public cdref: ChangeDetectorRef){}
    ngAfterContentChecked(){ this.cdref.detectChanges(); }
    onActivate(componentRef: any) {
        this.actionTemplate = componentRef.actionTemplate;
        this.pageTitleTemplate = componentRef.pageTitleTemplate;
    }
}

/** Integrations (`/app/admin/setup/integrations`): messaging, payment gateways, webhooks, integration activity. */
const routes: Routes = [{
    path: '', component: Layout,
    data: {code: 'INTEGRATIONS', title: 'Integrations', header: 'Integrations'},
    children: [
        {path: '', pathMatch: 'full', redirectTo: 'messaging'},
        {path: '', loadChildren: () => import('./org-admin.module').then(m => m.OrgIntegrationAdminModule)}
    ]
}];

@NgModule({
    imports: [
        CommonModule, ReactiveFormsModule,
        RouterModule.forChild(routes),
        GlobalModule
    ],
    declarations: [Layout]
})
export class OrgIntegrationModule {}
