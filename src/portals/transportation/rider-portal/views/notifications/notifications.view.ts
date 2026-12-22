import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ViewExtender} from "@app-global";
import {Notification, NotificationSerializer} from "./notifications.serializer";
import {RiderService} from "../../services/rider.service";

@Component({
  selector: 'app-rider-notifications',
  templateUrl: './notifications.view.html',
  providers: [RiderService],
  styles: [`:host{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;height:100%;}`],
  standalone: false
})
export class NotificationsView extends ViewExtender<Notification> implements OnInit {
  items: Notification[] = [];
  filtered: Notification[] = [];
  selected: Notification | null = null;
  query = '';
  typeFilter = '';
  unreadCount = 0;
  error: string | null = null;

  constructor(
    public override activatedRoute: ActivatedRoute,
    public override service: RiderService,
    private riderService: RiderService
  ) {
    super(activatedRoute, service);
  }

  ngOnInit() {
    this.load();
  }

  load() {
    this.isLoading = true;
    this.error = null;
    this.riderService.getMyNotifications().subscribe({
      next: (data: any) => {
        const list = Array.isArray(data) ? data : (data?.entities || []);
        this.items = list.map((n: any) => new Notification({
          id: n.id, channel: n.channel, type: n.type, title: n.title,
          message: n.message, isRead: n.isRead, readAt: n.readAt, createdAt: n.createdAt
        }));
        this.unreadCount = this.items.filter(n => !n.isRead).length;
        this.applyFilter();
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; this.error = 'Failed to load notifications'; }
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
    if (!n.isRead) this.markRead(Number(n.id));
  }

  markRead(id: number | string) {
    this.riderService.markNotificationRead(Number(id)).subscribe({
      next: () => {
        const n = this.items.find(x => String(x.id) === String(id));
        if (n) { n.isRead = true; n.readAt = new Date().toISOString(); }
        this.unreadCount = this.items.filter(x => !x.isRead).length;
      }
    });
  }

  markAllRead() {
    this.riderService.markAllNotificationsRead().subscribe({
      next: () => {
        this.items.forEach(n => { n.isRead = true; });
        this.unreadCount = 0;
      }
    });
  }

  initials(n: Notification): string {
    const src = (n.title || n.type || 'N').trim();
    return src.split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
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
