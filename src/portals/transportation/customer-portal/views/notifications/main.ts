import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ViewExtender} from "@app-global";
import {CoreResponse} from "@app-global";
import {Notification} from "../../domains/customer.serializer";
import {CustomerService} from "../../services/customer.service";

@Component({
  selector: 'app-customer-notifications',
  templateUrl: './main.html', styles: [`:host{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;height:100%;}`],
  standalone: false,
  providers: [CustomerService]
})
export class NotificationsView extends ViewExtender<Notification> implements OnInit {
  loading = false;
  error: string | null = null;
  items: Notification[] = [];
  filtered: Notification[] = [];
  selected: Notification | null = null;
  query = '';
  typeFilter = '';
  unreadCount = 0;

  constructor(public override activatedRoute: ActivatedRoute,
              public override service: CustomerService) {
    super(activatedRoute, service);
  }

  ngOnInit() {
    this.populateGrid();
  }

  override populateGrid() {
    this.loading = true;
    this.error = null;
    this.service.getMyNotifications().subscribe({
      next: (resp: CoreResponse<Notification[]>) => {
        this.loading = false;
        this.items = (resp.entities || []).map((n: any) => new Notification(n));
        this.unreadCount = this.items.filter(n => !n.isRead).length;
        this.applyFilter();
      },
      error: (err: any) => {
        this.loading = false;
        this.error = err?.error?.error_description || err?.message || 'Failed to load notifications';
      }
    });
  }

  applyFilter() {
    const q = this.query.trim().toLowerCase();
    this.filtered = this.items.filter(n =>
      (!this.typeFilter || n.type === this.typeFilter) &&
      (!q || (n.title || '').toLowerCase().includes(q) || (n.message || '').toLowerCase().includes(q)));
  }

  get distinctTypes(): string[] {
    return [...new Set(this.items.map(n => n.type).filter(Boolean))] as string[];
  }

  select(n: Notification) {
    this.selected = n;
    if (!n.isRead) this.markRead(n.id);
  }

  markRead(id: number | string) {
    this.service.markNotificationRead(Number(id)).subscribe({
      next: () => {
        const n = this.items.find(x => String(x.id) === String(id));
        if (n) { n.isRead = true; n.readAt = new Date().toISOString(); }
        this.unreadCount = this.items.filter(x => !x.isRead).length;
      }
    });
  }

  iconFor(n: Notification): string {
    const t = (n.type || '').toLowerCase();
    if (t.includes('damage') || t.includes('incident')) return 'fa-exclamation-triangle';
    if (t.includes('payment') || t.includes('billing')) return 'fa-credit-card';
    if (t.includes('booking') || t.includes('ride') || t.includes('trip')) return 'fa-calendar-check-o';
    if (t.includes('document') || t.includes('kyc') || t.includes('verif')) return 'fa-file-text-o';
    if (t.includes('rental') || t.includes('agreement')) return 'fa-car';
    return 'fa-bell-o';
  }

}
