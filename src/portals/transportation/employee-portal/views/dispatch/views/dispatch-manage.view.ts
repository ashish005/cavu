import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ViewExtender, SharedService, ASIDE_CLASS, ASIDE_SIZE} from "@app-global";
import {TripSheetService, VehicleAssignmentService, DispatchLookupService} from "../services/dispatch.service";
import {ClientGrid} from "@app-global";
import {TripSheetCeComponent} from "../components/trip-sheet-ce.component";
import {AssignmentCeComponent} from "../components/assignment-ce.component";

@Component({
  selector: 'app-trip-manage',
  templateUrl: './trip-manage.html',
  providers: [TripSheetService, DispatchLookupService],
  styles: [`:host{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;height:100%;}`],
  standalone: false
})
export class TripManageView extends ViewExtender<any> implements OnInit {
  loading = false;
  error: string | null = null;

  clientGrid = new ClientGrid(['trackerNo','driver.fullName','vehicle.vehicleNo','fromDate','tillDate']);

  constructor(
    public override activatedRoute: ActivatedRoute,
    public override service: TripSheetService,
    public sharedService: SharedService
  ) {
    super(activatedRoute, service);
    this.gridOptions.header = { title: '', desc: '', add: false, refresh: true, edit: false, delete: false };
    this.gridOptions.columnDefs = [
      {headerName: 'Tracker #', field: 'trackerNo', width: 110},
      {headerName: 'Driver', field: 'driver.fullName', width: 150},
      {headerName: 'Vehicle', field: 'vehicle.vehicleNo', width: 110},
      {headerName: 'From', field: 'fromDate', width: 140},
      {headerName: 'Till', field: 'tillDate', width: 140},
      {headerName: 'Distance (km)', field: 'travelDistance', width: 110},
      {headerName: 'Lines', field: 'lines', width: 80,
        valueFormatter: (p: any) => p.value?.length ?? 0},
      {headerName: 'Charges', field: 'travelCharges', width: 100,
        valueFormatter: (p: any) => p.value != null ? Number(p.value).toLocaleString('en-IN') : '—'}
    ];
  }

  ngOnInit() {
    this.populateGrid();
  }

  override populateGrid() {
    this.loading = true;
    (this.service as TripSheetService).listAll().subscribe({
      next: (data: any) => {
        this.clientGrid.setData(Array.isArray(data) ? data : []);
        this.applyClientView();
        this.loading = false;
        this.isLoading = false;
        this.error = null;
      },
      error: (err: any) => {
        this.loading = false;
        this.isLoading = false;
        this.error = err?.error?.message || err?.message || 'Failed to load trip sheets';
      }
    });
  }

  applyClientView() {
    const v = this.clientGrid.view();
    this.gridData = v.rows;
    this.gridOptions.total = v.total;
  }

  override applyFilters() { this.clientGrid.page = 1; this.applyClientView(); }
  override resetFilters() { this.clientGrid.reset(); this.applyClientView(); }
  override moveToPage(pager?: any) { this.clientGrid.applyPager(pager); this.applyClientView(); }

  onRowClick(row: any) {
    this.showPopup('detail', row, `Trip Sheet #${row?.id || ''}`);
  }

  openStart() {
    this.showPopup('start', null, 'Start Trip');
  }

  showPopup(mode: string, data: any, title: string) {
    const popup = { header: { text: title, desc: '' }, aside: ASIDE_CLASS.RIGHT, size: ASIDE_SIZE.W_75 };
    const inputData: any = { mode, data };
    this.sharedService.showCustomPopup(TripSheetCeComponent, popup, inputData).then(
      () => { this.sharedService.destroy(); this.populateGrid(); },
      () => { this.sharedService.destroy(); });
  }
}

@Component({
  selector: 'app-assignment-manage',
  templateUrl: './assignment-manage.html',
  providers: [VehicleAssignmentService, DispatchLookupService],
  standalone: false
})
export class AssignmentManageView extends ViewExtender<any> implements OnInit {
  loading = false;
  error: string | null = null;
  clientGrid = new ClientGrid(['id','vehicleId','driverId','transportShiftId']);

  constructor(
    public override activatedRoute: ActivatedRoute,
    public override service: VehicleAssignmentService,
    public sharedService: SharedService
  ) {
    super(activatedRoute, service);
    this.gridOptions.header = { title: '', desc: '', add: false, refresh: true, edit: false, delete: false };
    this.gridOptions.columnDefs = [
      {headerName: 'ID', field: 'id', width: 70},
      {headerName: 'Vehicle', field: 'vehicleId', width: 100},
      {headerName: 'Driver', field: 'driverId', width: 130,
        valueFormatter: (p: any) => (p.value || '').slice(0, 8)},
      {headerName: 'Shift', field: 'transportShiftId', width: 90},
      {headerName: 'Valid From', field: 'validFrom', width: 110},
      {headerName: 'Valid Till', field: 'validTill', width: 110},
      {headerName: 'Direct Rider', field: 'isDirectRider', width: 100,
        cellRenderer: (p: any) => p.value ? 'Yes' : 'No'},
      {headerName: 'Ride Provider', field: 'hasRideProvider', width: 110,
        cellRenderer: (p: any) => p.value ? 'Yes' : 'No'}
    ];
  }

  ngOnInit() {
    this.populateGrid();
  }

  override populateGrid() {
    this.loading = true;
    (this.service as VehicleAssignmentService).listAll().subscribe({
      next: (data: any) => {
        this.clientGrid.setData(Array.isArray(data) ? data : []);
        this.applyClientView();
        this.loading = false;
        this.isLoading = false;
        this.error = null;
      },
      error: (err: any) => {
        this.loading = false;
        this.isLoading = false;
        this.error = err?.error?.message || err?.message || 'Failed to load assignments';
      }
    });
  }

  applyClientView() {
    const v = this.clientGrid.view();
    this.gridData = v.rows;
    this.gridOptions.total = v.total;
  }

  override applyFilters() { this.clientGrid.page = 1; this.applyClientView(); }
  override resetFilters() { this.clientGrid.reset(); this.applyClientView(); }
  override moveToPage(pager?: any) { this.clientGrid.applyPager(pager); this.applyClientView(); }

  openCreate() {
    const popup = { header: { text: 'New Vehicle Assignment', desc: '' }, aside: ASIDE_CLASS.RIGHT, size: ASIDE_SIZE.W_50 };
    this.sharedService.showCustomPopup(AssignmentCeComponent, popup, {}).then(
      () => { this.sharedService.destroy(); this.populateGrid(); },
      () => { this.sharedService.destroy(); });
  }
}
