import {Component, OnInit} from "@angular/core";
import {ActivatedRoute, Router} from "@angular/router";
import {AppPermissionService, buildEmployeeNav} from "@app-global";

@Component({selector:'st-layout',
  standalone: false,
  templateUrl: './templates/layout.html'
})
export class MainLayout implements OnInit {
    public navList: Array<any> = buildEmployeeNav(this.permService, [
        {
            key: 'Workspace',
            children:[
                { routeTo: ['dashboard'], icon:"fa fa-dashboard", key: 'Dashboard' }
            ]
        }
    ]);
    constructor(public router: Router,
                public activatedRoute: ActivatedRoute,
                public permService: AppPermissionService){}
    ngOnInit() {}
    onActivate(componentRef){}
}
