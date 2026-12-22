import {ChangeDetectorRef, Component, OnInit} from "@angular/core";
import {ActivatedRoute, Router, RouterModule} from "@angular/router";
import {CommonModule} from "@angular/common";
import {AppPermissionService, buildEmployeeNav, GlobalModule} from "@app-global";
import {ReactiveFormsModule} from "@angular/forms";

@Component({
  templateUrl: './templates/layout.html',
  standalone: true,
    imports: [CommonModule, GlobalModule, RouterModule, ReactiveFormsModule]
})
export class MainLayout implements OnInit {
    public navList: Array<any> = buildEmployeeNav(this.permService, [
        {
            key: 'Overview',
            children:[
                { routeTo: ['dashboard'], icon:"fa fa-dashboard", key: 'Dashboard' }
            ]
        },
        {
            key: 'Fleet',
            children:[
                { routeTo: ['vehicle'], icon:"fa fa-truck", key: 'Vehicles' },
                { routeTo: ['driver'], icon:"fa fa-id-card", key: 'Drivers' },
                { routeTo: ['contractor'], icon:"fa fa-users", key: 'Contractors' }
            ]
        },
        {
            key: 'Operations',
            children:[
                { routeTo: ['operations'], icon:"fa fa-cogs", key: 'Agreements, KYC & Dispatch' }
            ]
        },
        {
            key: 'Master Data',
            children:[
                { routeTo: ['master-data'], icon:"fa fa-database", key: 'Master Data Studio' }
            ]
        },
        {
            key: 'Agreements',
            children:[
                { routeTo: ['payout-plan', 'driver-plan'], icon:"fa fa-money", key: 'Driver Payout Plan' },
                { routeTo: ['payout-plan', 'vehicle-plan'], icon:"fa fa-money", key: 'Vehicle Payout Plan' }
            ]
        },
        {
            key: 'Compliance',
            children:[
                { routeTo: ['vehicle/inspection'], icon:"fa fa-id-card-o", key: 'Verification' },
                { routeTo: ['vehicle/inspection'], icon:"fa fa-wrench", key: 'Inspections' }
            ]
        },
        {
            key: 'Dispatch',
            children:[
                { routeTo: ['booking/rcpt'], icon:"fa fa-file-text-o", key: 'Booking Receipts' },
                { routeTo: ['booking/tracker'], icon:"fa fa-location-arrow", key: 'Trip Tracker' }
            ]
        },
        {
            key: 'Master',
            children:[
                { routeTo: ['contractor/payment'], icon:"fa fa-credit-card", key: 'Contractor Payments' },
                { routeTo: ['driver/payout'], icon:"fa fa-money", key: 'Driver Payouts' },
                { routeTo: ['driver/payment'], icon:"fa fa-credit-card", key: 'Driver Payments' },
                { routeTo: ['vehicle/payout'], icon:"fa fa-money", key: 'Vehicle Payouts' }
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
