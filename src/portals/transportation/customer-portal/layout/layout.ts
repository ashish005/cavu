import {ChangeDetectorRef, Component, OnInit, TemplateRef} from "@angular/core";
import {ActivatedRoute, NavigationEnd, Router, RouterModule} from "@angular/router";
import {CommonModule} from "@angular/common";
import {GlobalModule} from "@app-global";
import {filter} from "rxjs/operators";

@Component({
  templateUrl: './templates/layout.html',
  standalone: true,
  imports: [CommonModule, GlobalModule, RouterModule],
  styles: [`
    :host{display:flex;flex-direction:column;height:100vh;height:100dvh}
    :host>.app{flex:1 1 auto;min-height:0;min-width:0}
    :host .app-content{min-height:0;min-width:0}
    :host .app-content>*{min-width:0}
    :host #content-main{flex:1 1 auto;min-height:0;min-width:0;overflow:auto}
    :host .app-aside{min-height:0!important;height:100%}
  `]
})
export class MainLayout implements OnInit {
    public pageTitleTemplate: TemplateRef<any>;
    public actionTemplate: TemplateRef<any>;
    public pageTitle = '';
    public pageIcon = 'fa fa-th';
    public navList: Array<any> = [
        {
            key: 'Portal',
            children:[
                { routeTo: ['dashboard'], icon:"fa fa-dashboard", key: 'Dashboard' },
                { routeTo: ['explore'], icon:"fa fa-compass", key: 'Explore' },
                { routeTo: ['trips'], icon:"fa fa-calendar-check-o", key: 'My Trips' },
                { routeTo: ['account'], icon:"fa fa-user", key: 'My Account' }
            ]
        }
    ];
    constructor(public router: Router, public activatedRoute: ActivatedRoute,
                public cdref: ChangeDetectorRef){}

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
