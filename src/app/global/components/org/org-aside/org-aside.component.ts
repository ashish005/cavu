import {
    Component,
    Input
} from '@angular/core';
import {ActivatedRoute, Router, RouterModule} from "@angular/router";
import {AuthService} from "@app-third-party";
import {CommonModule} from "@angular/common";
import {OrgLookup, OrgLookupService} from "./../../../services";

@Component({
  selector: 'org-aside',
  templateUrl:'./org-aside.html',
  standalone: true,
  imports: [ CommonModule, RouterModule ]
})
export class OrgAsideComponent {
    @Input() showInvoice: boolean | string = false;
    @Input() showInbox: boolean | string = false;
    public navList: Array<any>;
    @Input() set data(val: Array<any>){
        this.navList = val || [];
    };
    voucherPanelOpen = false;

    constructor(public router: Router,
                public activatedRoute: ActivatedRoute,
                public authService: AuthService, public lookupService: OrgLookupService){
    }

    get orgLookup(): OrgLookup { return this.lookupService.getOrgLookup(); }

    routeToUrl(item) {
        this.router.navigate(item.routeTo, { relativeTo: this.activatedRoute.parent });
    }

    signout = () => this.authService.logout();

    toggleVoucherPanel() { this.voucherPanelOpen = !this.voucherPanelOpen; }

    get voucherGroups(): Array<{ label: string, items: any[] }> {
        const g: any = this.orgLookup?.groupedVoucherTypes || {};
        return [
            { label: 'Accounting', items: g.accounting || [] },
            { label: 'Inventory', items: g.inventory || [] },
            { label: 'Accounting + Inventory', items: g.acct_inventory || [] },
            { label: 'Orders', items: g.order || [] }
        ].filter(gr => gr.items.length > 0);
    }

    get hasVouchers(): boolean { return this.voucherGroups.length > 0; }

    get initials(): string {
        const raw = this.authService.username || this.authService.email || '';
        const parts = raw.split(/[^a-zA-Z]+/).filter(p => p.length > 0);
        let _name = '';
        if (parts.length > 0) {
            _name = parts[0][0].toUpperCase();
            if (parts[1]?.[0]) {
                _name += ' ' + parts[1][0].toUpperCase();
            }
        }
        return _name || '?';
    }

    onNewVoucherClick(voucherType: any) {
        this.router.navigate(['invoice', 'create', voucherType.masterType], {relativeTo: this.activatedRoute});
    }
}
