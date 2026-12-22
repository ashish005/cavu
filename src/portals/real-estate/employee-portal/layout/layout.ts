import {ChangeDetectorRef, Component, OnInit, TemplateRef} from "@angular/core";
import {ActivatedRoute, NavigationEnd, Router} from "@angular/router";
import {AppPermissionService, buildEmployeeNav} from "@app-global";
import {filter} from "rxjs/operators";

@Component({selector:'st-layout',
  templateUrl: './templates/layout.html',
  standalone: false
})
export class MainLayout implements OnInit {
    public navList: Array<any> = buildEmployeeNav(this.permService, [
      {
          key: 'Business',
          children:[
              { routeTo: ['dashboard'], icon:"fa fa-dashboard", key: 'Dashboard' },
              { routeTo: ['project'], icon:"fa fa-briefcase", key: 'Projects' },
              { routeTo: ['product'], icon:"fa fa-cubes", key: 'Services' }
          ]
      }
  ]);
    public pageTitleTemplate: TemplateRef<any>;
    public actionTemplate: TemplateRef<any>;
    public pageTitle = '';
    public pageIcon = 'fa fa-th';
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
