import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ViewExtender, ClientGrid} from "@app-global";
import {CoreResponse} from "@app-global";
import {Payment} from "../../domains/customer.serializer";
import {CustomerService} from "../../services/customer.service";

@Component({
  selector: 'app-customer-payments',
  templateUrl: './payments.view.html', styles: [`:host{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;height:100%;}`],
  standalone: false,
  providers: [CustomerService]
})
export class PaymentsView extends ViewExtender<Payment> implements OnInit {
  clientGrid = new ClientGrid();
  error: string | null = null;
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

  override populateGrid() {
    this.isLoading = true;
    this.customerService.getMyPayments().subscribe({
      next: (resp: CoreResponse<Payment[]>) => {
        this.gridData = resp.entities || [];
        this.clientGrid.setData(this.gridData);
        this.applyClientView();
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });
  }

  override ngOnDestroy() { super.ngOnDestroy(); }
}
