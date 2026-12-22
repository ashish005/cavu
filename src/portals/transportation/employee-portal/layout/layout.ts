import {ChangeDetectorRef, Component, OnInit, TemplateRef} from "@angular/core";
import {ActivatedRoute, NavigationEnd, Router, RouterModule} from "@angular/router";
import {CommonModule} from "@angular/common";
import {AppPermissionService, buildEmployeeNav, GlobalModule} from "@app-global";
import {ReactiveFormsModule} from "@angular/forms";
import {filter} from "rxjs/operators";

@Component({
  templateUrl: './templates/layout.html',
  host: {'class': 'tms-shell'},
  standalone: true,
    imports: [CommonModule, GlobalModule, RouterModule, ReactiveFormsModule]
})
export class MainLayout implements OnInit {
    public pageTitleTemplate: TemplateRef<any>;
    public actionTemplate: TemplateRef<any>;
    public pageTitle = '';
    public pageIcon = 'fa fa-th';
    public navList: Array<any> = buildEmployeeNav(this.permService, [
        {
            key: 'Overview',
            children:[
                { routeTo: ['dashboard'], icon:"fa fa-dashboard", key: 'Dashboard' }
            ]
        },
        {
            key: 'Manage',
            children:[
                { routeTo: ['fleet'], icon:"fa fa-truck", key: 'Fleet' },
                { routeTo: ['operations'], icon:"fa fa-cogs", key: 'Operations' },
                { routeTo: ['finance'], icon:"fa fa-money", key: 'Finance' },
                { routeTo: ['master-data'], icon:"fa fa-database", key: 'Master Data' }
            ]
        }
    ]);
    constructor(public router: Router, public activatedRoute: ActivatedRoute,
                public cdref: ChangeDetectorRef, public permService: AppPermissionService){}

    ngOnInit() {
        this.updateTitle();
        this.router.events.pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
            .subscribe(() => { this.updateTitle(); this.pageTitleTemplate = null; this.actionTemplate = null; });
    }

    private updateTitle() {
        let r = this.router.routerState.snapshot.root;
        while (r.firstChild) r = r.firstChild;
        this.pageTitle = r.data?.['title'] || r.data?.['header'] || '';
        this.pageIcon = r.data?.['icon'] || 'fa fa-th';
    }

    private activatedComponent: any = null;

    onActivate(componentRef){
        this.activatedComponent = componentRef || null;
        this.syncTemplates();
    }

    private syncTemplates() {
        const c = this.activatedComponent;
        this.pageTitleTemplate = c?.pageTitleTemplate || null;
        this.actionTemplate = c?.actionTemplate || null;
    }

    ngAfterContentChecked() {
        this.syncTemplates();
        this.cdref.detectChanges();
    }

    routeToUrl=(path)=> this.router.navigate([path], {relativeTo: this.activatedRoute});
}
