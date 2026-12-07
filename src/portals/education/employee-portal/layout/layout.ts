import {ChangeDetectorRef, Component, Injector, OnInit, TemplateRef, ViewChild} from "@angular/core";
import {ActivatedRoute, Router} from "@angular/router";
import {AppPermissionService, buildEmployeeNav, OrgLookup, OrgLookupService} from "@app-global";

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
    constructor(public router: Router, public activatedRoute: ActivatedRoute, public cdref: ChangeDetectorRef,
                public permService: AppPermissionService, public lookupService: OrgLookupService){
        this.orgLookup = this.lookupService.getOrgLookup();
    }

    ngOnInit() {}
    onActivate(componentRef) {}
    ngAfterContentChecked() { this.cdref.detectChanges(); }

    routeToUrl=(path)=> this.router.navigate([path], {relativeTo: this.activatedRoute});
}
