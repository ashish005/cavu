import {ChangeDetectorRef, Component, OnInit} from "@angular/core";
import {ActivatedRoute, Router, RouterModule} from "@angular/router";
import {CommonModule} from "@angular/common";
import {GlobalModule} from "@app-global";

@Component({
  templateUrl: './templates/layout.html',
  standalone: true,
  imports: [CommonModule, GlobalModule, RouterModule]
})
export class MainLayout implements OnInit {
    public navList: Array<any> = [
        {
            key: 'Portal',
            children:[
                { routeTo: ['dashboard'], icon:"fa fa-dashboard", key: 'Dashboard' },
                { routeTo: ['trips'], icon:"fa fa-motorcycle", key: 'My Trips' },
                { routeTo: ['updates'], icon:"fa fa-bell", key: 'Alerts & Activity' },
                { routeTo: ['account'], icon:"fa fa-user", key: 'Account' }
            ]
        }
    ];
    constructor(public router: Router, public activatedRoute: ActivatedRoute,
                public cdref: ChangeDetectorRef){}

    ngOnInit() {}

    onActivate(componentRef){}
    ngAfterContentChecked() { this.cdref.detectChanges(); }

    routeToUrl=(path)=> this.router.navigate([path], {relativeTo: this.activatedRoute});
}
