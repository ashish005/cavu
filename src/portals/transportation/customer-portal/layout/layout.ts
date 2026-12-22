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
                { routeTo: ['explore'], icon:"fa fa-compass", key: 'Explore' },
                { routeTo: ['bookings'], icon:"fa fa-calendar-check-o", key: 'My Bookings' },
                { routeTo: ['account'], icon:"fa fa-user", key: 'My Account' }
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
