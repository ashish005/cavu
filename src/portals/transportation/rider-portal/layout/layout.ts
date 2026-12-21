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
            key: 'Trips',
            children:[
                { routeTo: ['dashboard'], icon:"fa fa-dashboard", key: 'Dashboard' },
                { routeTo: ['bookings'], icon:"fa fa-motorcycle", key: 'My Bookings' },
                { routeTo: ['rentals'], icon:"fa fa-road", key: 'My Rentals' },
            ]
        },
        {
            key: 'Book',
            children:[
                { routeTo: ['registration'], icon:"fa fa-plus", key: 'Register' },
                { routeTo: ['bookings'], icon:"fa fa-calendar", key: 'Book a Ride' },
            ]
        },
        {
            key: 'Activity',
            children:[
                { routeTo: ['profile'], icon:"fa fa-user", key: 'Profile' },
                { routeTo: ['documents'], icon:"fa fa-file-text-o", key: 'Documents' },
                { routeTo: ['payments'], icon:"fa fa-credit-card", key: 'Payments' },
                { routeTo: ['damages'], icon:"fa fa-exclamation-triangle", key: 'Damages' },
                { routeTo: ['notifications'], icon:"fa fa-bell", key: 'Notifications' }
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