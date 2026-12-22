import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ViewExtender} from "@app-global";
import {CoreResponse} from "@app-global";
import {Agreement} from "../../domains/customer.serializer";
import {CustomerService} from "../../services/customer.service";

@Component({
  selector: 'app-customer-agreements',
  templateUrl: './agreements.view.html', standalone: false,
  providers: [CustomerService]
})
export class AgreementsView extends ViewExtender<Agreement> implements OnInit {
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

  override moveToPage(_pager?: any) { this.populateGrid(); }

  override populateGrid() {
    this.isLoading = true;
    this.customerService.getMyAgreements().subscribe({
      next: (resp: CoreResponse<Agreement[]>) => {
        this.gridData = resp.entities || [];
        this.gridOptions.total = this.gridData.length;
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });
  }

  override ngOnDestroy() { super.ngOnDestroy(); }
}
