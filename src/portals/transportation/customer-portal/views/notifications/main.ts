import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ViewExtender} from "@app-global";
import {CoreResponse} from "@app-global";
import {Notification} from "../../domains/customer.serializer";
import {CustomerService} from "../../services/customer.service";

@Component({
  selector: 'app-customer-notifications',
  templateUrl: './main.html', standalone: false,
  providers: [CustomerService]
})
export class NotificationsView extends ViewExtender<Notification> implements OnInit {
  loading = false;
  error: string | null = null;

  constructor(public override activatedRoute: ActivatedRoute,
              public override service: CustomerService) {
    super(activatedRoute, service);
    this.gridOptions.header = { title: '', desc: '', add: false, refresh: true, edit: false, delete: false };
    this.gridOptions.columnDefs = [
      {headerName: 'Title', field: 'title', width: 200},
      {headerName: 'Message', field: 'message', width: 300},
      {headerName: 'Type', field: 'type', width: 100},
      {headerName: 'Read', field: 'isRead', width: 60},
      {headerName: 'Created At', field: 'createdAt', width: 150}
    ];
  }

  ngOnInit() {
    this.populateGrid();
  }

  override moveToPage(_pager?: any) { this.populateGrid(); }

  override populateGrid() {
    this.loading = true;
    this.service.getMyNotifications().subscribe({
      next: (resp: CoreResponse<Notification[]>) => {
        this.loading = false;
        this.isLoading = false;
        this.gridData = resp.entities?.map((n: any) => new Notification(n)) || [];
        this.gridOptions.total = resp.count || 0;
        this.error = null;
      },
      error: (err: any) => {
        this.loading = false;
        this.isLoading = false;
        this.error = err?.error?.error_description || err?.message || 'Failed to load notifications';
      }
    });
  }

  markRead(id: number) {
    this.service.markNotificationRead(id).subscribe({
      next: () => {
        const n = this.gridData.find(x => String(x.id) === String(id));
        if (n) n.isRead = true;
      }
    });
  }

  actionCb(row: any) {
    this.markRead(row.id);
  }
}
