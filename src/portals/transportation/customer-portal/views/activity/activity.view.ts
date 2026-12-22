import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ViewExtender} from "@app-global";
import {CoreResponse} from "@app-global";
import {ActivityItem} from "../../domains/customer.serializer";
import {CustomerService} from "../../services/customer.service";

@Component({
  selector: 'app-customer-activity',
  templateUrl: './activity.view.html', standalone: false,
  providers: [CustomerService]
})
export class ActivityView extends ViewExtender<ActivityItem> implements OnInit {
  constructor(
    public override activatedRoute: ActivatedRoute,
    public override service: CustomerService,
    private customerService: CustomerService
  ) {
    super(activatedRoute, service);
    this.gridOptions.header = { title: '', desc: '', add: false, refresh: true, edit: false, delete: false };
    this.gridOptions.columnDefs = [
      {headerName: 'Time', field: 'timestamp', width: 170,
        valueFormatter: (p: any) => p.value ? new Date(p.value).toLocaleString() : '—'},
      {headerName: 'Action', field: 'action', width: 220},
      {headerName: 'Details', field: 'details', width: 500}
    ];
  }

  ngOnInit() {
    this.populateGrid();
  }

  override moveToPage(_pager?: any) { this.populateGrid(); }

  override populateGrid() {
    this.isLoading = true;
    this.customerService.getMyActivity().subscribe({
      next: (resp: CoreResponse<ActivityItem[]>) => {
        this.gridData = resp.entities || [];
        this.gridOptions.total = this.gridData.length;
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });
  }

  override ngOnDestroy() { super.ngOnDestroy(); }
}
