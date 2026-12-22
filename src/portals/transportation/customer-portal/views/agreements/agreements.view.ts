import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ViewExtender, ClientGrid} from "@app-global";
import {CoreResponse} from "@app-global";
import {Agreement} from "../../domains/customer.serializer";
import {CustomerService} from "../../services/customer.service";

@Component({
  selector: 'app-customer-agreements',
  templateUrl: './agreements.view.html', styles: [`:host{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;height:100%;}`],
  standalone: false,
  providers: [CustomerService]
})
export class AgreementsView extends ViewExtender<Agreement> implements OnInit {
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
      {headerName: 'Agreement', field: 'agreementRef', width: 130},
      {headerName: 'Vehicle', field: 'vehicleRegNumber', width: 120,
        valueGetter: (p: any) => p.data?.vehicleRegNumber || p.data?.allottedRegNumber || '—'},
      {headerName: 'Fleet Code', field: 'allottedFleetCode', width: 110},
      {headerName: 'Model', field: 'modelName', width: 160},
      {headerName: 'Category', field: 'category', width: 110},
      {headerName: 'Plan', field: 'planName', width: 110},
      {headerName: 'Duration', field: 'duration', width: 90,
        valueGetter: (p: any) => p.data ? `${p.data.duration} ${p.data.durationUnit || 'days'}` : ''},
      {headerName: 'Total Payable', field: 'totalPayable', width: 120,
        cellRenderer: (params: any) => `₹${params.value?.toLocaleString('en-IN') || '—'}`},
      {headerName: 'Payment', field: 'paymentStatus', width: 100,
        cellRenderer: (params: any) => {
          const s = params.value;
          const cls = s === 'PAID' ? 'badge bg-success' : s === 'FAILED' ? 'badge bg-danger' : 'badge bg-warning';
          return `<span class="${cls}">${s || '—'}</span>`;
        }},
      {headerName: 'Agreement', field: 'agreementStatus', width: 100,
        cellRenderer: (params: any) => {
          const s = params.value;
          const cls = s === 'ACTIVE' ? 'badge bg-success' :
                      s === 'COMPLETED' ? 'badge bg-info' :
                      s === 'TERMINATED' || s === 'EXPIRED' ? 'badge bg-danger' : 'badge bg-warning';
          return `<span class="${cls}">${s || '—'}</span>`;
        }},
      {headerName: 'Start', field: 'startAt', width: 140},
      {headerName: 'Expiry', field: 'expiryAt', width: 140},
      {headerName: 'Pickup', field: 'pickupLocationName', width: 140},
      {headerName: 'Drop-off', field: 'dropoffLocationName', width: 140}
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
    this.customerService.getMyAgreements().subscribe({
      next: (resp: CoreResponse<Agreement[]>) => {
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
