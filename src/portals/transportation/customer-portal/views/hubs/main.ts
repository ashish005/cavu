import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ViewExtender} from "@app-global";
import {CoreResponse} from "@app-global";
import {ServiceLocation} from "../../domains/customer.serializer";
import {CustomerService} from "../../services/customer.service";

@Component({
  selector: 'app-customer-hubs',
  templateUrl: './main.html', standalone: false,
  providers: [CustomerService]
})
export class HubsView extends ViewExtender<ServiceLocation> implements OnInit {
  loading = false;
  error: string | null = null;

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

  override moveToPage(_pager?: any) { this.loadLocations(); }

  loadLocations() {
    this.loading = true;
    this.service.getServiceLocations().subscribe({
      next: (resp: CoreResponse<ServiceLocation[]>) => {
        this.loading = false;
        this.isLoading = false;
        this.gridData = resp.entities?.map((l: any) => new ServiceLocation(l)) || [];
        this.gridOptions.total = resp.count || 0;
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
