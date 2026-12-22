import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ViewExtender} from "@app-global";
import {CoreResponse} from "@app-global";
import {Payment} from "../../domains/customer.serializer";
import {CustomerService} from "../../services/customer.service";

@Component({
  selector: 'app-customer-payments',
  templateUrl: './payments.view.html', standalone: false,
  providers: [CustomerService]
})
export class PaymentsView extends ViewExtender<Payment> implements OnInit {
  constructor(
    public override activatedRoute: ActivatedRoute,
    public override service: CustomerService,
    private customerService: CustomerService
  ) {
    super(activatedRoute, service);
    this.gridOptions.header = { title: '', desc: '', add: false, refresh: true, edit: false, delete: false };
    this.gridOptions.columnDefs = [
      {headerName: 'Transaction ID', field: 'transactionId', width: 180},
      {headerName: 'Type', field: 'type', width: 140},
      {headerName: 'Mode', field: 'mode', width: 110},
      {headerName: 'Amount', field: 'amount', width: 110,
        cellRenderer: (params: any) => `₹${params.value?.toLocaleString('en-IN') || '—'}`},
      {headerName: 'Status', field: 'status', width: 100,
        cellRenderer: (params: any) => {
          const s = params.value;
          const cls = s === 'SUCCESS' ? 'badge bg-success' :
                      s === 'FAILED' ? 'badge bg-danger' : 'badge bg-warning';
          return `<span class="${cls}">${s || '—'}</span>`;
        }},
      {headerName: 'Vehicle', field: 'vehicleNumber', width: 120},
      {headerName: 'Reference', field: 'referenceId', width: 140},
      {headerName: 'Processed At', field: 'processedAt', width: 160,
        valueGetter: (p: any) => p.data?.processedAt || p.data?.createdAt}
    ];
  }

  ngOnInit() {
    this.populateGrid();
  }

  override moveToPage(_pager?: any) { this.populateGrid(); }

  override populateGrid() {
    this.isLoading = true;
    this.customerService.getMyPayments().subscribe({
      next: (resp: CoreResponse<Payment[]>) => {
        this.gridData = resp.entities || [];
        this.gridOptions.total = this.gridData.length;
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });
  }

  override ngOnDestroy() { super.ngOnDestroy(); }
}
