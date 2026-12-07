import {ChangeDetectorRef, Component, OnInit} from "@angular/core";
import {ActivatedRoute, Router, RouterModule} from "@angular/router";
import {CommonModule} from "@angular/common";
import {AppPermissionService, buildEmployeeNav, GlobalModule} from "@app-global";

@Component({
  templateUrl: './templates/layout.html',
  standalone: true,
  imports: [CommonModule, GlobalModule, RouterModule]
})
export class MainLayout implements OnInit {
    public navList: Array<any> = buildEmployeeNav(this.permService, [
        {
            key: 'Main',
            children:[
                { routeTo: ['dashboard'], icon:"fa fa-dashboard", key: 'Dashboard' }
            ]
        },
        {
            key: 'Fleet & Contracts',
            children:[
                { routeTo: ['vehicle'], icon:"fa fa-truck", key: 'Vehicles' },
                { routeTo: ['contractor'], icon:"fa fa-users", key: 'Contractors' },
                { routeTo: ['vehicle/payout'], icon:"fa fa-money", key: 'Vehicle Payouts' },
                { routeTo: ['contractor/payment'], icon:"fa fa-credit-card", key: 'Contractor Payments' }
            ]
        },
        {
            key: 'Maintenance',
            children:[
                { routeTo: ['vehicle/inspection'], icon:"fa fa-wrench", key: 'Inspections' }
            ]
        },
        {
            key: 'Drivers',
            children:[
                { routeTo: ['driver'], icon:"fa fa-id-card", key: 'Drivers' },
                { routeTo: ['driver/payout'], icon:"fa fa-money", key: 'Driver Payouts' },
                { routeTo: ['driver/payment'], icon:"fa fa-credit-card", key: 'Driver Payments' }
            ]
        },
        {
            key: 'Bookings',
            children:[
                { routeTo: ['booking/rcpt'], icon:"fa fa-file-text-o", key: 'Booking Receipts' },
                { routeTo: ['booking/tracker'], icon:"fa fa-location-arrow", key: 'Trip Tracker' }
            ]
        },
        {
            key: 'Payouts',
            children:[
                { routeTo: ['payout-plan', 'driver-plan'], icon:"fa fa-money", key: 'Driver Payout Plan' },
                { routeTo: ['payout-plan', 'vehicle-plan'], icon:"fa fa-money", key: 'Vehicle Payout Plan' }
            ]
        }
    ]);
    constructor(public router: Router, public activatedRoute: ActivatedRoute,
                public cdref: ChangeDetectorRef, public permService: AppPermissionService){}

    ngOnInit() {}

    onActivate(componentRef){}
    ngAfterContentChecked() { this.cdref.detectChanges(); }

    routeToUrl=(path)=> this.router.navigate([path], {relativeTo: this.activatedRoute});
}
