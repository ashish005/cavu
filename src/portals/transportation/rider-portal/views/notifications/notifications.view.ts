import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ViewExtender} from "@app-global";
import {Notification, NotificationSerializer, NotificationQueryOptions} from "./notifications.serializer";
import {RiderService} from "../../services/rider.service";

@Component({
  templateUrl: './notifications.view.html',
  providers: [RiderService],
  standalone: false
})
export class NotificationsView extends ViewExtender<Notification> implements OnInit {
  unreadCount = 0;

  constructor(
    public override activatedRoute: ActivatedRoute,
    public override service: RiderService,
    private riderService: RiderService
  ) {
    super(activatedRoute, service);
    this.gridOptions.header = { title: '', desc: '', add: false, refresh: true, edit: false, delete: false };
    this.gridOptions.columnDefs = [
      {headerName: 'ID', field: 'id', width: 80},
      {headerName: 'Channel', field: 'channel', width: 100},
      {headerName: 'Type', field: 'type', width: 120},
      {headerName: 'Title', field: 'title', width: 200},
      {headerName: 'Message', field: 'message', width: 300},
      {headerName: 'Read', field: 'isRead', width: 80,
        cellRenderer: (params: any) => params.value ? '<i class="fa fa-check-circle text-success"></i>' : '<i class="fa fa-circle text-warning"></i>'
      },
      {headerName: 'Created At', field: 'createdAt', width: 150}
    ];
  }

  ngOnInit() {
    super.populateGrid();
    this.loadUnreadCount();
  }

  override ngOnDestroy() { super.ngOnDestroy(); }

  loadUnreadCount() {
    this.riderService.getMyNotifications().subscribe({
      next: (data: any) => {
        const notifications = data?.entities || data || [];
        this.unreadCount = notifications.filter((n: any) => !n.isRead).length;
      }
    });
  }

  markAllRead() {
    this.riderService.markAllNotificationsRead().subscribe({
      next: () => {
        this.refreshGrid();
        this.unreadCount = 0;
      }
    });
  }

  markRead(id: number) {
    this.riderService.markNotificationRead(id).subscribe({
      next: () => {
        this.refreshGrid();
        this.loadUnreadCount();
      }
    });
  }
}