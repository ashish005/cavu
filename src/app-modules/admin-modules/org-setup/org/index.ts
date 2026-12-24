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
            isFLatChildren: true, key: 'Organisation',
            children: [
                { routeTo: ['profile'], icon: 'fa fa-institution', key: 'Profile' },
                { routeTo: ['settings'], icon: 'fa fa-globe', key: 'Regional settings' },
                { routeTo: ['branding'], icon: 'fa fa-paint-brush', key: 'Branding' },
                { routeTo: ['appearance'], icon: 'fa fa-adjust', key: 'Appearance' },
                { routeTo: ['features'], icon: 'fa fa-toggle-on', key: 'Features' },
                { routeTo: ['branches'], icon: 'fa fa-sitemap', key: 'Branches' },
                { routeTo: ['hosts'], icon: 'fa fa-link', key: 'Host names' }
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

/** Organisation management (`/app/admin/setup/org`): profile, regional settings, branding, appearance, features, branches, host names. */
const routes: Routes = [{
    path: '', component: Layout,
    data: {code: 'ORG', title: 'Organisation', header: 'Organisation'},
    children: [
        {path: '', pathMatch: 'full', redirectTo: 'profile'},
        {path: '', loadChildren: () => import('./org-admin.module').then(m => m.OrgManagementAdminModule)}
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
export class OrgManagementModule {}
