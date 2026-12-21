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
            key: 'Main',
            children:[
                { routeTo: ['dashboard'], icon:"fa fa-dashboard", key: 'Dashboard' },
                { routeTo: ['bookings'], icon:"fa fa-calendar-check-o", key: 'My Bookings' }
            ]
        },
        {
            key: 'Catalog',
            children:[
                { routeTo: ['catalog'], icon:"fa fa-car", key: 'Vehicle Catalog' }
            ]
        },
        {
            key: 'Hubs',
            children:[
                { routeTo: ['hubs'], icon:"fa fa-map-marker", key: 'Service Hubs' }
            ]
        },
        {
            key: 'KYC',
            children:[
                { routeTo: ['profile'], icon:"fa fa-user", key: 'Profile' },
                { routeTo: ['documents'], icon:"fa fa-file-text-o", key: 'Documents' }
            ]
        },
        {
            key: 'Notifications',
            children:[
                { routeTo: ['notifications'], icon:"fa fa-bell", key: 'Notifications' },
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
