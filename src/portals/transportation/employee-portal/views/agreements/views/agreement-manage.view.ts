import {Component, OnInit, TemplateRef, ViewChild} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ViewExtender} from "@app-global";
import {AgreementService, AgreementLookupService} from "../services/agreement.service";
import {NgbModal} from "@ng-bootstrap/ng-bootstrap";
import {ClientGrid} from "@app-global";

const TERMINAL = ['Completed', 'Cancelled', 'Terminated', 'Expired'];
const CUSTOMER_TYPES = ['Rider', 'Lessee', 'CabPartner', 'FleetClient'];
const PAYMENT_METHODS = ['Cash', 'Online', 'EnricherAiPay'];

@Component({
  selector: 'app-agreement-manage',
  templateUrl: './agreement-manage.html',
  providers: [AgreementService, AgreementLookupService],
  styles: [`:host{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;height:100%;}`],
  standalone: false
})
export class AgreementManageView extends ViewExtender<any> implements OnInit {
  @ViewChild('createModal') createModal!: TemplateRef<any>;
  @ViewChild('actionModal') actionModal!: TemplateRef<any>;

  loading = false;
  error: string | null = null;
  actionError = '';
  isSaving = false;
  clientGrid = new ClientGrid(['agreementRef','renterId','allottedRegNumber','agreementStatus','paymentStatus','modelName'], 'agreementStatus');

  riders: any[] = [];
  customers: any[] = [];
  models: any[] = [];
  plans: any[] = [];
  vehicles: any[] = [];
  locations: any[] = [];
  drivers: any[] = [];

  createForm: any = {};
  actionForm: any = {};
  selected: any = null;
  actionMode: 'activate' | 'complete' | 'terminate' | null = null;

  customerTypes = CUSTOMER_TYPES;
  paymentMethods = PAYMENT_METHODS;

  constructor(
    public override activatedRoute: ActivatedRoute,
    public override service: AgreementService,
    private lookups: AgreementLookupService,
    private modalService: NgbModal
  ) {
    super(activatedRoute, service);
    this.gridOptions.header = { title: '', desc: '', add: false, refresh: true, edit: false, delete: false };
    this.gridOptions.columnDefs = [
      {headerName: 'ID', field: 'id', width: 70},
      {headerName: 'Ref', field: 'agreementRef', width: 110},
      {headerName: 'Renter', field: 'renterId', width: 130,
        valueFormatter: (p: any) => (p.value || '').slice(0, 8)},
      {headerName: 'Vehicle', field: 'allottedRegNumber', width: 110},
      {headerName: 'Agreement', field: 'agreementStatus', width: 110,
        cellRenderer: (p: any) => this.badge(p.value)},
      {headerName: 'Payment', field: 'paymentStatus', width: 110,
        cellRenderer: (p: any) => this.badge(p.value)},
      {headerName: 'Total Payable', field: 'totalPayable', width: 120,
        valueFormatter: (p: any) => p.value != null ? Number(p.value).toLocaleString('en-IN') : '—'},
      {headerName: 'Agreement Date', field: 'agreementDate', width: 130},
      {headerName: 'Expires', field: 'expiryAt', width: 130}
    ];
  }

  ngOnInit() {
    this.populateGrid();
    this.loadLookups();
  }

  badge(v: any) {
    const s = (v || 'Unknown').toString();
    const cls = s === 'Active' || s === 'Success' || s === 'Confirmed' ? 'badge bg-success'
      : s === 'Pending' ? 'badge bg-warning'
      : s === 'Failed' || s === 'Cancelled' || s === 'Terminated' ? 'badge bg-danger'
      : 'badge bg-secondary';
    return `<span class="${cls}">${s}</span>`;
  }

  override populateGrid() {
    this.loading = true;
    (this.service as AgreementService).listAll().subscribe({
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
        this.error = err?.error?.message || err?.message || 'Failed to load agreements';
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

  loadLookups() {
    const u = (r: any) => Array.isArray(r) ? r : (r?.entities || r?.data || []);
    this.lookups.riders().subscribe(r => this.riders = u(r));
    this.lookups.customers().subscribe(r => this.customers = u(r));
    this.lookups.rentalVehicleModels().subscribe(r => this.models = u(r));
    this.lookups.rentalPlans().subscribe(r => this.plans = u(r));
    this.lookups.rentalVehicles().subscribe(r => this.vehicles = u(r));
    this.lookups.serviceLocations().subscribe(r => this.locations = u(r));
    this.lookups.drivers().subscribe(r => this.drivers = u(r));
  }

  openCreate() {
    this.createForm = {
      renterKind: 'rider', renterId: '', rentalVehicleModelId: '', rentalPlanId: '',
      customerType: 'Rider', allottedVehicleId: '', assignedDriverId: '',
      pickupLocationId: '', dropoffLocationId: ''
    };
    this.error = null;
    this.modalService.open(this.createModal, { size: 'lg', centered: true });
  }

  submitCreate() {
    const f = this.createForm;
    if (!f.renterId || !f.rentalVehicleModelId || !f.rentalPlanId) {
      this.error = 'Renter, vehicle model and plan are required';
      return;
    }
    this.isSaving = true;
    this.error = null;
    (this.service as AgreementService).createAgreement({
      renterId: f.renterKind === 'rider' ? f.renterId : null,
      customerId: f.renterKind === 'customer' ? f.renterId : null,
      rentalVehicleModelId: Number(f.rentalVehicleModelId),
      rentalPlanId: Number(f.rentalPlanId),
      customerType: f.customerType,
      allottedVehicleId: f.allottedVehicleId ? Number(f.allottedVehicleId) : null,
      assignedDriverId: f.assignedDriverId || null,
      pickupLocationId: f.pickupLocationId ? Number(f.pickupLocationId) : null,
      dropoffLocationId: f.dropoffLocationId ? Number(f.dropoffLocationId) : null
    }).subscribe({
      next: () => {
        this.modalService.dismissAll();
        this.isSaving = false;
        this.populateGrid();
      },
      error: (err) => {
        this.error = err?.error?.message || err?.error?.title || 'Create failed';
        this.isSaving = false;
      }
    });
  }

  onRowClick(row: any) {
    this.selected = row;
    this.actionError = '';
    this.actionForm = {};
    this.modalService.open(this.actionModal, { size: 'lg', centered: true });
  }

  canActivate() { return this.selected && ['Pending', 'Confirmed'].includes(this.selected.agreementStatus); }
  canComplete() { return this.selected && this.selected.agreementStatus === 'Active'; }
  canTerminate() { return this.selected && !TERMINAL.includes(this.selected.agreementStatus); }

  openAction(mode: 'activate' | 'complete' | 'terminate' | null) {
    this.actionMode = mode;
    this.actionForm = { depositMode: 'Cash' };
    this.actionError = '';
  }

  submitAction() {
    if (!this.selected || !this.actionMode) return;
    this.isSaving = true;
    this.actionError = '';
    const svc = this.service as AgreementService;
    const f = this.actionForm;
    const obs = this.actionMode === 'activate'
      ? svc.activate(this.selected.id, {
          allottedVehicleId: Number(f.allottedVehicleId),
          pickupOdometerKm: f.pickupOdometerKm ? Number(f.pickupOdometerKm) : null,
          pickupFuelLevelPct: f.pickupFuelLevelPct ? Number(f.pickupFuelLevelPct) : null,
          startAt: f.startAt ? new Date(f.startAt).toISOString() : null,
          depositMode: f.depositMode
        })
      : this.actionMode === 'complete'
      ? svc.complete(this.selected.id, {
          dropoffOdometerKm: f.dropoffOdometerKm ? Number(f.dropoffOdometerKm) : null,
          dropoffFuelLevelPct: f.dropoffFuelLevelPct ? Number(f.dropoffFuelLevelPct) : null
        })
      : svc.terminate(this.selected.id, f.reason);

    obs.subscribe({
      next: () => {
        this.modalService.dismissAll();
        this.isSaving = false;
        this.actionMode = null;
        this.populateGrid();
      },
      error: (err) => {
        this.actionError = err?.error?.message || err?.error?.title || 'Action failed';
        this.isSaving = false;
      }
    });
  }
}
