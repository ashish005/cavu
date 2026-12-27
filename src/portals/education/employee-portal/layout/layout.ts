import {ChangeDetectorRef, Component, Injector, OnInit, TemplateRef, ViewChild} from "@angular/core";
import {ActivatedRoute, NavigationEnd, Router} from "@angular/router";
import {AppPermissionService, buildEmployeeNav, OrgLookup, OrgLookupService} from "@app-global";
import {filter} from "rxjs/operators";

@Component({
    templateUrl: './templates/layout.html', standalone: false
})
export class Layout implements OnInit {
    public navList: Array<any> = buildEmployeeNav(this.permService, [
        {
            key: 'Academics',
            children: [
                {routeTo: ['dashboard'], icon: "fa fa-dashboard", key: 'Dashboard'},
                {routeTo: ['session'], icon: "fa fa-calendar", key: 'Session'},
                {routeTo: ['class'], icon: "fa fa-chalkboard", key: 'Class'},
                {routeTo: ['course'], icon: "fa fa-graduation-cap", key: 'Course', code: 'COURSE'},
                {routeTo: ['student'], icon: "fa fa-user", key: 'Students', code: 'STD'},
                {routeTo: ['student/fee'], icon: "fa fa-money", key: 'Fee Collection', code: 'FEE'},
                {routeTo: ['fee-plan'], icon: "fa fa-group", key: 'Fee Plans', code: 'FEE'},
                {routeTo: ['syllabus'], icon: "fa fa-book", key: 'Syllabus'}
            ]
        }
    ]);
    orgLookup: OrgLookup;
    constructor(public router: Router, public activatedRoute: ActivatedRoute,
                public cdref: ChangeDetectorRef,
                public permService: AppPermissionService, public lookupService: OrgLookupService){
        this.orgLookup = this.lookupService.getOrgLookup();
    }

    public pageTitleTemplate: TemplateRef<any>;
    public actionTemplate: TemplateRef<any>;
    public pageTitle = '';
    public pageIcon = 'fa fa-th';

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
