import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ViewExtender} from "@app-global";
import {Payment, PaymentSerializer, PaymentQueryOptions} from "./payments.serializer";
import {RiderService} from "../../services/rider.service";

@Component({
  templateUrl: './payments.view.html',
  providers: [RiderService],
  standalone: false
})
export class PaymentsView extends ViewExtender<Payment> implements OnInit {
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
    super.populateGrid();
  }

  override ngOnDestroy() { super.ngOnDestroy(); }
}