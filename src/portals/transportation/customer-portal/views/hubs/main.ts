import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ViewExtender, ClientGrid} from "@app-global";
import {CoreResponse} from "@app-global";
import {ServiceLocation} from "../../domains/customer.serializer";
import {CustomerService} from "../../services/customer.service";

@Component({
  selector: 'app-customer-hubs',
  templateUrl: './main.html', styles: [`:host{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;height:100%;}`],
  standalone: false,
  providers: [CustomerService]
})
export class HubsView extends ViewExtender<ServiceLocation> implements OnInit {
  loading = false;
  error: string | null = null;

  clientGrid = new ClientGrid();

  constructor(public override activatedRoute: ActivatedRoute,
              public override service: CustomerService) {
    super(activatedRoute, service);
    this.gridOptions.header = { title: '', desc: '', add: false, refresh: true, edit: false, delete: false };
    this.gridOptions.columnDefs = [
      {headerName: 'Hub Name', field: 'name', width: 200},
      {headerName: 'Code', field: 'code', width: 100},
      {headerName: 'Address', field: 'address', width: 250},
      {headerName: 'City', field: 'city', width: 120},
      {headerName: 'State', field: 'state', width: 120},
      {headerName: 'Pincode', field: 'pincode', width: 100},
      {headerName: 'Phone', field: 'phone', width: 120},
      {headerName: 'Email', field: 'email', width: 150},
    ];
  }

  ngOnInit() {
    this.loadLocations();
  }

  applyClientView() {
    if (!this.clientGrid.searchable.length) {
      this.clientGrid.searchable = (this.gridOptions?.columnDefs || []).map((c: any) => c.field).filter(Boolean);
    }
    const v = this.clientGrid.view();
    this.gridData = v.rows;
    this.gridOptions.total = v.total;
  }

  override applyFilters() { this.clientGrid.page = 1; this.applyClientView(); }
  override resetFilters() { this.clientGrid.reset(); this.applyClientView(); }
  override moveToPage(pager?: any) { this.clientGrid.applyPager(pager); this.applyClientView(); }

  loadLocations() {
    this.loading = true;
    this.service.getServiceLocations().subscribe({
      next: (resp: CoreResponse<ServiceLocation[]>) => {
        this.loading = false;
        this.isLoading = false;
        this.gridData = resp.entities?.map((l: any) => new ServiceLocation(l)) || [];
        this.clientGrid.setData(this.gridData);
        this.applyClientView();
        this.error = null;
      },
      error: (err: any) => {
        this.loading = false;
        this.isLoading = false;
        this.error = err?.error?.error_description || err?.message || 'Failed to load service locations';
      }
    });
  }

  actionCb(row: any) {}
}
