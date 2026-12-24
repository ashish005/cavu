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
            isFLatChildren: true, key: 'Access',
            children: [
                { routeTo: ['roles'], icon: 'fa fa-shield', key: 'Roles & permissions' },
                { routeTo: ['members'], icon: 'fa fa-users', key: 'Members' },
                { routeTo: ['member-types'], icon: 'fa fa-user-circle', key: 'Member types' },
                { routeTo: ['requirements'], icon: 'fa fa-check-square-o', key: 'Member requirements' },
                { routeTo: ['dashboards'], icon: 'fa fa-th-large', key: 'Dashboards' }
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

/** Access management (`/app/admin/setup/access`): roles & permissions, members, member types, member requirements, dashboards. */
const routes: Routes = [{
    path: '', component: Layout,
    data: {code: 'ACCESS', title: 'Access', header: 'Access'},
    children: [
        {path: '', pathMatch: 'full', redirectTo: 'roles'},
        {path: '', loadChildren: () => import('./org-admin.module').then(m => m.OrgAccessAdminModule)}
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
export class OrgAccessModule {}
