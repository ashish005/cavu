import {Component, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild} from "@angular/core";
import {AgreementService, AgreementLookupService} from "../services/agreement.service";

const TERMINAL = ['Completed', 'Cancelled', 'Terminated', 'Expired'];
const CUSTOMER_TYPES = ['Rider', 'Lessee', 'CabPartner', 'FleetClient'];
const PAYMENT_METHODS = ['Cash', 'Online', 'EnricherAiPay'];

@Component({
    selector: 'app-agreement-ce',
    templateUrl: './templates/agreement-ce.html',
    standalone: false
})
export class AgreementCeComponent implements OnInit {
    @Input() mode: 'create' | 'action' = 'create';
    @Input() set data(val: any) { this.selected = val; }
    @Output() onOk: EventEmitter<any> = new EventEmitter<any>();
    @Output() onCancel: EventEmitter<any> = new EventEmitter<any>();
    @ViewChild('footerTemplate', { static: true }) footerTemplate!: TemplateRef<any>;

    actionError = '';
    isSaving = false;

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

    constructor(private service: AgreementService, private lookups: AgreementLookupService) {}

    ngOnInit() {
        if (this.mode === 'create') {
            this.createForm = {
                renterKind: 'rider', renterId: '', rentalVehicleModelId: '', rentalPlanId: '',
                customerType: 'Rider', allottedVehicleId: '', assignedDriverId: '',
                pickupLocationId: '', dropoffLocationId: ''
            };
        } else {
            this.actionForm = {};
        }
        const u = (r: any) => Array.isArray(r) ? r : (r?.entities || r?.data || []);
        this.lookups.riders().subscribe(r => this.riders = u(r));
        this.lookups.customers().subscribe(r => this.customers = u(r));
        this.lookups.rentalVehicleModels().subscribe(r => this.models = u(r));
        this.lookups.rentalPlans().subscribe(r => this.plans = u(r));
        this.lookups.rentalVehicles().subscribe(r => this.vehicles = u(r));
        this.lookups.serviceLocations().subscribe(r => this.locations = u(r));
        this.lookups.drivers().subscribe(r => this.drivers = u(r));
    }

    close() { this.onCancel.emit(null); }

    canActivate() { return this.selected && ['Pending', 'Confirmed'].includes(this.selected.agreementStatus); }
    canComplete() { return this.selected && this.selected.agreementStatus === 'Active'; }
    canTerminate() { return this.selected && !TERMINAL.includes(this.selected.agreementStatus); }

    openAction(mode: 'activate' | 'complete' | 'terminate' | null) {
        this.actionMode = mode;
        this.actionForm = { depositMode: 'Cash' };
        this.actionError = '';
    }

    submitCreate() {
        const f = this.createForm;
        if (!f.renterId || !f.rentalVehicleModelId || !f.rentalPlanId) {
            this.actionError = 'Renter, vehicle model and plan are required';
            return;
        }
        this.isSaving = true;
        this.actionError = '';
        this.service.createAgreement({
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
            next: () => { this.isSaving = false; this.onOk.emit({ refresh: true }); },
            error: (err) => {
                this.actionError = err?.error?.message || err?.error?.title || 'Create failed';
                this.isSaving = false;
            }
        });
    }

    submitAction() {
        if (!this.selected || !this.actionMode) return;
        this.isSaving = true;
        this.actionError = '';
        const f = this.actionForm;
        const obs = this.actionMode === 'activate'
            ? this.service.activate(this.selected.id, {
                allottedVehicleId: Number(f.allottedVehicleId),
                pickupOdometerKm: f.pickupOdometerKm ? Number(f.pickupOdometerKm) : null,
                pickupFuelLevelPct: f.pickupFuelLevelPct ? Number(f.pickupFuelLevelPct) : null,
                startAt: f.startAt ? new Date(f.startAt).toISOString() : null,
                depositMode: f.depositMode
              })
            : this.actionMode === 'complete'
            ? this.service.complete(this.selected.id, {
                dropoffOdometerKm: f.dropoffOdometerKm ? Number(f.dropoffOdometerKm) : null,
                dropoffFuelLevelPct: f.dropoffFuelLevelPct ? Number(f.dropoffFuelLevelPct) : null
              })
            : this.service.terminate(this.selected.id, f.reason);

        obs.subscribe({
            next: () => { this.isSaving = false; this.onOk.emit({ refresh: true }); },
            error: (err) => {
                this.actionError = err?.error?.message || err?.error?.title || 'Action failed';
                this.isSaving = false;
            }
        });
    }
}
