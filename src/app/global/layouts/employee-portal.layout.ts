import {ChangeDetectorRef, Component, OnInit, TemplateRef, OnDestroy} from "@angular/core";
import {ActivatedRoute, NavigationEnd, Router, RouterModule} from "@angular/router";
import {CommonModule} from "@angular/common";
import {filter} from "rxjs/operators";
import {Subscription} from "rxjs";
import {AppPermissionService} from "../services/orgwise";
import {OrgHeaderComponent} from "../components/org/org-header/org-header.component";
import {OrgAsideComponent} from "../components/org/org-aside/org-aside.component";
import {BreadcrumbComponent} from "../components/breadcrumb/breadcrumb.component";

export const EMPLOYEE_COMMON_ROUES = [
    {
        isFLatChildren: false, key: 'Quotations',
        children:[
            { routeTo: ['invoice/sales/quotes'], icon:"fa fa-file-o", key: "Quotations" }
        ]
    },
    {
        isFLatChildren: false, key: 'Account & Finance',
        children:[
            { routeTo: ['office-expense'], icon:"fa fa-money", key: "Office Expenses" }
        ]
    },
    {
        isFLatChildren: false, key: 'Others',
        children:[
            { routeTo: ['compliance-report'], icon:"fa fa-group", code: "", key: 'Audit & Compliance' }
        ]
    },
    {
        isFLatChildren: false, key: 'Contact',
        children:[
            { routeTo: ['parties'], icon:"fa fa-group", key: 'Parties' }
        ]
    },
    /*{
          isFLatChildren: false, key: 'mainLayout.heading.pay_roll',
          children:[
              { routeTo: ['salary'], icon:"fa fa-credit-card", code: "SAL", name: "Salary", key: 'layout.salary' },
              { routeTo: ['salary/payroll'], icon:"fa fa-users", code:'SAL_PAYROLL', name: "Pay Roll", key: 'layout.payroll' }
          ]
      },*/
];

const cloneNavGroups = (groups: any[]): any[] =>
    (groups || []).map(g => ({ ...g, children: [...(g.children || [])] }));

/**
 * Builds the employee sidebar for any portal: permission-filtered work groups first,
 * then the shared business groups (EMPLOYEE_COMMON_ROUES unless `includeCommon` is false).
 * Self-service links (Profile, My Tasks, Messages, Docs, Support) live in the header
 * user menu instead — see DEFAULT_ACCOUNT_MENU in org-header.
 * Groups/items accept `{ key, icon?, children: [{ routeTo, icon, key, code? }] }`;
 * add sector groups by passing them as `workGroups` — no aside changes needed.
 */
function buildEmployeeNav(
    permService: { getEmployeeNavList(routes: Array<any>): Array<any> },
    workGroups: any[],
    includeCommon = true
): any[] {
    return permService.getEmployeeNavList(cloneNavGroups([
        ...workGroups,
        ...(includeCommon ? EMPLOYEE_COMMON_ROUES : [])
    ]));
}

@Component({
  templateUrl: './templates/employee-portal.layout.html',
  standalone: true,
  imports: [CommonModule, RouterModule, OrgHeaderComponent, OrgAsideComponent, BreadcrumbComponent]
  // styles: [`
  //   :host{display:flex;flex-direction:column;height:100vh;height:100dvh}
  //   :host>.app{flex:1 1 auto;min-height:0;min-width:0}
  //   :host .app-content{min-height:0;min-width:0}
  //   :host .app-content>*{min-width:0}
  //   :host #content-main{flex:1 1 auto;min-height:0;min-width:0;overflow:auto}
  //   :host .app-aside{min-height:0!important;height:100%}
  // `]
})
export class EmployeePortalLayout implements OnInit, OnDestroy {
    public pageTitleTemplate: TemplateRef<any>;
    public actionTemplate: TemplateRef<any>;
    public pageTitle = '';
    public pageIcon = 'fa fa-th';
    public navList: Array<any> = [];
    private routerSub: Subscription;
    constructor(public router: Router, public activatedRoute: ActivatedRoute,
                public cdref: ChangeDetectorRef,
                public permService: AppPermissionService){}
    
    ngOnInit() {
        const workGroups = this.activatedRoute.snapshot.data['workGroups'] || [];
        this.navList = buildEmployeeNav(this.permService, workGroups);
        this.updateTitle();
        this.routerSub = this.router.events.pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
            .subscribe(() => { this.updateTitle(); this.pageTitleTemplate = null; this.actionTemplate = null; });
    }

    ngOnDestroy() {
        this.routerSub?.unsubscribe();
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
