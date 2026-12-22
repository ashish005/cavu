import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ViewExtender, ClientGrid} from "@app-global";
import {Payment} from "./payments.serializer";
import {RiderService} from "../../services/rider.service";

@Component({
  selector: 'app-rider-payments',
  templateUrl: './payments.view.html',
  providers: [RiderService],
  styles: [`:host{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;height:100%;}`],
  standalone: false
})
export class PaymentsView extends ViewExtender<Payment> implements OnInit {
  clientGrid = new ClientGrid();
  error: string | null = null;
  constructor(
    public override activatedRoute: ActivatedRoute,
    public override service: RiderService,
    private riderService: RiderService
  ) {
    super(activatedRoute, service);
    this.gridOptions.header = { title: '', desc: '', add: false, refresh: true, edit: false, delete: false };
    this.gridOptions.columnDefs = [
      {headerName: 'Transaction ID', field: 'id', width: 150},
      {headerName: 'Type', field: 'type', width: 150},
      {headerName: 'Mode', field: 'paymentMode', width: 100},
      {headerName: 'Amount', field: 'amount', width: 100,
        cellRenderer: (params: any) => `₹${params.value?.toLocaleString('en-IN') || '—'}`
      },
      {headerName: 'Status', field: 'status', width: 100,
        cellRenderer: (params: any) => {
          const status = params.value;
          const badgeClass = status === 'SUCCESS' ? 'badge bg-success' : 
                            status === 'FAILED' ? 'badge bg-danger' : 'badge bg-warning';
          return `<span class="${badgeClass}">${status}</span>`;
        }
      },
      {headerName: 'Vehicle', field: 'vehicleNumber', width: 120},
      {headerName: 'Created At', field: 'createdAt', width: 150}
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
    this.riderService.getMyPayments().subscribe({
      next: (data: any) => {
        const list = Array.isArray(data) ? data : [];
        this.gridData = list.map((p: any) => new Payment({
          id: p.transactionId || p.id,
          idempotencyKey: p.idempotencyKey,
          riderId: p.renterId,
          vehicleNumber: p.vehicleNumber,
          type: p.type,
          paymentMode: p.mode,
          amount: p.amount,
          status: (p.status || '').toString().toUpperCase(),
          referenceId: p.referenceId,
          notes: p.notes,
          verifiedServerSide: p.verifiedServerSide,
          createdAt: p.processedAt ?? p.createdAt
        }));
        this.clientGrid.setData(this.gridData);
        this.applyClientView();
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });
  }

  override ngOnDestroy() { super.ngOnDestroy(); }
}