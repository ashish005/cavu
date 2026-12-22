import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ViewExtender} from "@app-global";
import {Rental} from "./rentals.serializer";
import {RiderService} from "../../services/rider.service";

@Component({
  selector: 'app-rider-rentals',
  templateUrl: './rentals.view.html',
  providers: [RiderService],
  standalone: false
})
export class RentalsView extends ViewExtender<Rental> implements OnInit {
  constructor(
    public override activatedRoute: ActivatedRoute,
    public override service: RiderService,
    private riderService: RiderService
  ) {
    super(activatedRoute, service);
    this.gridOptions.header = { title: '', desc: '', add: false, refresh: true, edit: false, delete: false };
    this.gridOptions.columnDefs = [
      {headerName: 'Rental ID', field: 'id', width: 100},
      {headerName: 'Vehicle', field: 'vehicleCode'},
      {headerName: 'Reg Number', field: 'registrationNumber'},
      {headerName: 'Model', field: 'modelName'},
      {headerName: 'Category', field: 'category', width: 100},
      {headerName: 'Status', field: 'status', width: 100,
        cellRenderer: (params: any) => {
          const status = params.value;
          const badgeClass = status === 'ACTIVE' ? 'badge bg-success' : 
                            status === 'BLOCKED' ? 'badge bg-danger' : 
                            status === 'EXPIRED' ? 'badge bg-warning' : 'badge bg-secondary';
          return `<span class="${badgeClass}">${status}</span>`;
        }
      },
      {headerName: 'Start Date', field: 'startAt', width: 130},
      {headerName: 'Expiry Date', field: 'expiryAt', width: 130},
      {headerName: 'Plan (Days)', field: 'planDays', width: 90}
    ];
  }

  ngOnInit() {
    this.populateGrid();
  }

  override moveToPage(_pager?: any) { this.populateGrid(); }

  override populateGrid() {
    this.isLoading = true;
    this.riderService.getMyAgreements().subscribe({
      next: (data: any) => {
        const list = Array.isArray(data) ? data : [];
        this.gridData = list.map((a: any) => new Rental({
          id: a.id,
          riderId: a.renterId,
          vehicleId: a.allottedVehicleId,
          vehicleCode: a.allottedFleetCode,
          registrationNumber: a.allottedRegNumber || a.allottedVehicle?.registrationNumber,
          modelId: a.rentalVehicleModelId,
          modelName: a.model?.rentalName,
          category: a.model?.category,
          planDays: a.duration,
          startAt: a.startAt,
          expiryAt: a.expiryAt,
          endAt: a.completedAt ?? a.expiryAt,
          status: (a.agreementStatus || '').toString().toUpperCase(),
          allotmentPhotos: a.allotmentPhotos,
          allotmentCondition: a.allotmentCondition,
          exchangeHistory: a.exchangeHistory,
          iotEvents: a.iotEvents
        }));
        this.gridOptions.total = this.gridData.length;
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });
  }

  override ngOnDestroy() { super.ngOnDestroy(); }
}