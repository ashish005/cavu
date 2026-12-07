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
  styles: [`
    :host { display: contents; }

    .voucher-quick-create {
      padding: 10px 12px 8px;
      border-bottom: 1px solid rgba(0, 0, 0, 0.07);
    }

    .voucher-toggle {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 10px;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      background: #fff;
      color: #334155;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      transition: border-color .15s ease, color .15s ease, box-shadow .15s ease;
    }

    .voucher-toggle:hover {
      border-color: #3b82f6;
      color: #1d4ed8;
      box-shadow: 0 1px 4px rgba(59, 130, 246, 0.15);
    }

    .voucher-toggle.open { border-color: #3b82f6; color: #1d4ed8; }

    .voucher-caret {
      margin-left: auto;
      font-size: 10px;
      transition: transform .2s ease;
    }

    .voucher-toggle.open .voucher-caret { transform: rotate(180deg); }

    .voucher-panel {
      margin-top: 8px;
      max-height: 340px;
      overflow-y: auto;
    }

    .voucher-group-label {
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.6px;
      color: #94a3b8;
      padding: 8px 4px 4px;
    }

    .voucher-item {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 7px 10px;
      border: none;
      background: transparent;
      border-radius: 6px;
      font-size: 13px;
      color: #334155;
      cursor: pointer;
      text-align: left;
      transition: background .12s ease, color .12s ease;
    }

    .voucher-item:hover {
      background: #eff6ff;
      color: #1d4ed8;
    }

    .voucher-name {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .voucher-tags { display: flex; gap: 4px; flex-shrink: 0; }

    .voucher-tag {
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.4px;
      padding: 1px 6px;
      border-radius: 8px;
    }

    .tag-acc { background: #dcfce7; color: #15803d; }
    .tag-inv { background: #fef3c7; color: #b45309; }
  `],
  standalone: true,
  imports: [ CommonModule, RouterModule ]
})
export class OrgAsideComponent {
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
