import {Component, OnInit, TemplateRef, ViewChild} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ViewExtender} from "@app-global";
import {TripSheetService, VehicleAssignmentService} from "../services/dispatch.service";
import {NgbModal} from "@ng-bootstrap/ng-bootstrap";
import {TmsResourceService} from "@app-global";
import {ClientGrid} from "@app-global";
import {Injector, Injectable} from "@angular/core";

const passThrough = { fromJson: (j: any) => j, toJson: (m: any) => m };

/** Lookups for dispatch pickers (drivers, fleet vehicles, shifts, line heads). */
@Injectable()
export class DispatchLookupService extends TmsResourceService<any> {
    constructor(public override injector: Injector) {
        super(injector, 'trip-sheets', passThrough);
    }

    private fetch(path: string) {
        return this.httpClient.get<any>(`${this.tmsSectorAPIUrl}/${path}`, this.requestHeaders);
    }

    drivers() { return this.fetch('driver'); }
    vehicles() { return this.fetch('vehicle'); }
    shifts() { return this.fetch('transport-shifts'); }
    lineHeads() { return this.fetch('trip-sheet-line-heads'); }
}

@Component({
  selector: 'app-trip-manage',
  templateUrl: './trip-manage.html',
  providers: [TripSheetService, DispatchLookupService],
  styles: [`:host{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;height:100%;}`],
  standalone: false
})
export class TripManageView extends ViewExtender<any> implements OnInit {
  @ViewChild('detailModal') detailModal!: TemplateRef<any>;
  @ViewChild('startModal') startModal!: TemplateRef<any>;
  @ViewChild('completeModal') completeModal!: TemplateRef<any>;

  loading = false;
  error: string | null = null;
  actionError = '';
  isSaving = false;

  drivers: any[] = [];
  vehicles: any[] = [];
  lineHeads: any[] = [];

  selected: any = null;
  startForm: any = {};
  completeForm: any = { lines: [] as any[] };
  clientGrid = new ClientGrid(['trackerNo','driver.fullName','vehicle.vehicleNo','fromDate','tillDate']);

  constructor(
    public override activatedRoute: ActivatedRoute,
    public override service: TripSheetService,
    private lookups: DispatchLookupService,
    private modalService: NgbModal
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
    const u = (r: any) => Array.isArray(r) ? r : (r?.entities || r?.data || []);
    this.lookups.drivers().subscribe(r => this.drivers = u(r));
    this.lookups.vehicles().subscribe(r => this.vehicles = u(r));
    this.lookups.lineHeads().subscribe(r => this.lineHeads = u(r));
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

  pendingLines(sheet: any): any[] {
    return (sheet?.lines || []).filter((l: any) => l.approvalStatus !== 'Approved');
  }

  onRowClick(row: any) {
    this.selected = row;
    this.actionError = '';
    this.modalService.open(this.detailModal, { size: 'xl', centered: true });
  }

  reloadSelected() {
    if (!this.selected) return;
    (this.service as TripSheetService).getTrip(this.selected.id).subscribe({
      next: (s: any) => {
        this.selected = s;
        const idx = this.gridData.findIndex((g: any) => g.id === s.id);
        if (idx >= 0) this.gridData[idx] = s;
      }
    });
  }

  lineAction(line: any, approve: boolean) {
    this.isSaving = true;
    this.actionError = '';
    const obs = approve
      ? (this.service as TripSheetService).approveLine(line.id)
      : (this.service as TripSheetService).rejectLine(line.id);
    obs.subscribe({
      next: () => { this.isSaving = false; this.reloadSelected(); },
      error: (err) => { this.actionError = err?.error?.message || 'Line action failed'; this.isSaving = false; }
    });
  }

  openStart() {
    this.startForm = { bookingId: '', driverId: '', vehicleId: '', operatorId: '', fromDate: '', fromMeterReading: '' };
    this.actionError = '';
    this.modalService.open(this.startModal, { size: 'lg', centered: true });
  }

  submitStart() {
    const f = this.startForm;
    if ((!f.bookingId && (!f.driverId || !f.vehicleId)) || !f.fromDate || f.fromMeterReading === '') {
      this.actionError = 'Provide booking ID, or driver + vehicle, plus start date and meter reading';
      return;
    }
    this.isSaving = true;
    this.actionError = '';
    (this.service as TripSheetService).start({
      bookingId: f.bookingId ? Number(f.bookingId) : null,
      driverId: f.driverId || null,
      vehicleId: f.vehicleId ? Number(f.vehicleId) : null,
      operatorId: f.operatorId ? Number(f.operatorId) : null,
      fromDate: new Date(f.fromDate).toISOString(),
      fromMeterReading: Number(f.fromMeterReading)
    }).subscribe({
      next: () => {
        this.modalService.dismissAll();
        this.isSaving = false;
        this.populateGrid();
      },
      error: (err) => {
        this.actionError = err?.error?.message || err?.error?.title || 'Start failed';
        this.isSaving = false;
      }
    });
  }

  openComplete() {
    this.completeForm = {
      tillMeterReading: '', tillDate: '',
      lines: [{ tripSheetLineHeadId: '', amount: '', measurementValue: '' }]
    };
    this.actionError = '';
    this.modalService.open(this.completeModal, { size: 'lg', centered: true });
  }

  addLine() {
    this.completeForm.lines.push({ tripSheetLineHeadId: '', amount: '', measurementValue: '' });
  }

  removeLine(i: number) {
    this.completeForm.lines.splice(i, 1);
  }

  submitComplete() {
    const f = this.completeForm;
    if (f.tillMeterReading === '' || !f.tillDate) {
      this.actionError = 'Till meter reading and date are required';
      return;
    }
    const lines = (f.lines || [])
      .filter((l: any) => l.tripSheetLineHeadId && l.amount !== '')
      .map((l: any) => ({
        tripSheetLineHeadId: Number(l.tripSheetLineHeadId),
        amount: Number(l.amount),
        measurementValue: l.measurementValue !== '' ? Number(l.measurementValue) : 0,
        billDocId: null
      }));
    this.isSaving = true;
    this.actionError = '';
    (this.service as TripSheetService).complete(this.selected.id, {
      tillMeterReading: Number(f.tillMeterReading),
      tillDate: new Date(f.tillDate).toISOString(),
      lines
    }).subscribe({
      next: () => {
        this.modalService.dismissAll();
        this.isSaving = false;
        this.populateGrid();
      },
      error: (err) => {
        this.actionError = err?.error?.message || err?.error?.title || 'Complete failed';
        this.isSaving = false;
      }
    });
  }
}

@Component({
  selector: 'app-assignment-manage',
  templateUrl: './assignment-manage.html',
  providers: [VehicleAssignmentService, DispatchLookupService],
  standalone: false
})
export class AssignmentManageView extends ViewExtender<any> implements OnInit {
  @ViewChild('createModal') createModal!: TemplateRef<any>;

  loading = false;
  error: string | null = null;
  actionError = '';
  isSaving = false;

  drivers: any[] = [];
  vehicles: any[] = [];
  shifts: any[] = [];
  createForm: any = {};
  clientGrid = new ClientGrid(['id','vehicleId','driverId','transportShiftId']);

  constructor(
    public override activatedRoute: ActivatedRoute,
    public override service: VehicleAssignmentService,
    private lookups: DispatchLookupService,
    private modalService: NgbModal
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
    const u = (r: any) => Array.isArray(r) ? r : (r?.entities || r?.data || []);
    this.lookups.drivers().subscribe(r => this.drivers = u(r));
    this.lookups.vehicles().subscribe(r => this.vehicles = u(r));
    this.lookups.shifts().subscribe(r => this.shifts = u(r));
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
    this.createForm = { vehicleId: '', driverId: '', transportShiftId: '', validFrom: '', validTill: '', isDirectRider: false, hasRideProvider: false };
    this.actionError = '';
    this.modalService.open(this.createModal, { size: 'lg', centered: true });
  }

  submitCreate() {
    const f = this.createForm;
    if (!f.vehicleId || !f.driverId || !f.transportShiftId || !f.validFrom || !f.validTill) {
      this.actionError = 'Vehicle, driver, shift and validity dates are required';
      return;
    }
    this.isSaving = true;
    this.actionError = '';
    (this.service as VehicleAssignmentService).createAssignment({
      vehicleId: Number(f.vehicleId),
      driverId: f.driverId,
      transportShiftId: Number(f.transportShiftId),
      validFrom: f.validFrom,
      validTill: f.validTill,
      isDirectRider: !!f.isDirectRider,
      hasRideProvider: !!f.hasRideProvider
    }).subscribe({
      next: () => {
        this.modalService.dismissAll();
        this.isSaving = false;
        this.populateGrid();
      },
      error: (err) => {
        this.actionError = err?.error?.message || err?.error?.title || 'Create failed';
        this.isSaving = false;
      }
    });
  }
}
