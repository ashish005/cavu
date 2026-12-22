import {Component, Directive, OnInit, TemplateRef, ViewChild} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ViewExtender, TmsResourceService} from "@app-global";
import {
    MasterDataService, ServiceLocationService, RentalPlanService,
    RentalVehicleModelService, RideBookingTypeService
} from "../services/master-data.service";
import {NgbModal} from "@ng-bootstrap/ng-bootstrap";
import {ClientGrid} from "@app-global";

export interface MasterColumn {
    headerName: string;
    field: string;
    width?: number;
    kind?: 'bool' | 'enum' | 'date';
    format?: (params: any) => string;
}

export interface MasterField {
    key: string;
    label: string;
    type: 'text' | 'number' | 'select' | 'checkbox' | 'date' | 'textarea';
    options?: { value: string; label: string }[];
    numeric?: boolean;
    required?: boolean;
    fullWidth?: boolean;
    defaultChecked?: boolean;
    lookup?: 'vehicleModels';
}

export interface MasterConfig {
    subtitle: string;
    columns: MasterColumn[];
    fields: MasterField[];
    lookup?: 'vehicleModels';
}

const ENUM_LABEL = (v: any) =>
    v == null ? '—' : String(v).replace(/([a-z])([A-Z])/g, '$1 $2');

@Directive()
export abstract class MasterDataViewBase extends ViewExtender<any> implements OnInit {
    abstract config: MasterConfig;

    @ViewChild('editModal') editModal!: TemplateRef<any>;

    loading = false;
    error: string | null = null;
    actionError = '';
    isSaving = false;
    isDeleting = false;

    editing: any = null;
    form: any = {};
    vehicleModels: any[] = [];
    clientGrid!: ClientGrid;

    constructor(
        public override activatedRoute: ActivatedRoute,
        public override service: MasterDataService,
        protected modalService: NgbModal
    ) {
        super(activatedRoute, service);
        this.gridOptions.header = { title: '', desc: '', add: false, refresh: true, edit: false, delete: false };
    }

    ngOnInit() {
        this.pageTitle = this.config?.subtitle || this.pageTitle;
        this.gridOptions.columnDefs = this.config.columns.map(c => ({
            headerName: c.headerName,
            field: c.field,
            width: c.width ?? 140,
            valueFormatter: c.format
                ? undefined
                : c.kind === 'bool' ? (p: any) => (p.value ? 'Yes' : 'No')
                : c.kind === 'enum' ? (p: any) => ENUM_LABEL(p.value)
                : c.kind === 'date' ? (p: any) => (p.value ? new Date(p.value).toLocaleDateString() : '—')
                : undefined,
            ...(c.format ? { valueFormatter: c.format } : {})
        }));
        this.clientGrid = new ClientGrid(this.config.columns.map(c => c.field));
        this.populateGrid();
        if (this.config.lookup === 'vehicleModels') {
            this.service.vehicleModels().subscribe({
                next: (r: any) => {
                    this.vehicleModels = Array.isArray(r) ? r : (r?.entities || r?.data || []);
                }
            });
        }
    }

    modelName(id: any) {
        return this.vehicleModels.find(m => m.id === id)?.name || id;
    }

    optionsFor(fd: MasterField) {
        if (fd.options) return fd.options;
        if (fd.lookup === 'vehicleModels') {
            return this.vehicleModels.map(m => ({ value: String(m.id), label: m.name || `Model ${m.id}` }));
        }
        return [];
    }

    applyClientView() {
        const v = this.clientGrid.view();
        this.gridData = v.rows;
        this.gridOptions.total = v.total;
    }

    override applyFilters() { this.clientGrid.page = 1; this.applyClientView(); }
    override resetFilters() { this.clientGrid.reset(); this.applyClientView(); }

    override populateGrid() {
        this.loading = true;
        this.service.listAll().subscribe({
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
                this.error = err?.error?.message || err?.message || 'Failed to load records';
            }
        });
    }

    override moveToPage(pager?: any) { this.clientGrid.applyPager(pager); this.applyClientView(); }

    openCreate() {
        this.editing = null;
        this.form = this.blankForm();
        this.actionError = '';
        this.modalService.open(this.editModal, { size: 'lg', centered: true });
    }

    onRowClick(row: any) {
        this.editing = row;
        this.form = this.toForm(row);
        this.actionError = '';
        this.modalService.open(this.editModal, { size: 'lg', centered: true });
    }

    private blankForm(): any {
        const f: any = {};
        this.config.fields.forEach(fd => f[fd.key] = fd.type === 'checkbox' ? !!fd.defaultChecked : '');
        return f;
    }

    private toForm(row: any): any {
        const f = this.blankForm();
        this.config.fields.forEach(fd => {
            const v = row?.[fd.key];
            if (v === null || v === undefined) return;
            if (fd.type === 'checkbox') f[fd.key] = !!v;
            else if (fd.type === 'date' && v) f[fd.key] = String(v).slice(0, 10);
            else if (fd.numeric) f[fd.key] = String(v);
            else f[fd.key] = v;
        });
        return f;
    }

    private buildPayload(): any | null {
        const payload: any = {};
        for (const fd of this.config.fields) {
            let v = this.form[fd.key];
            if (v === '' || v === null || v === undefined) {
                if (fd.required) { this.actionError = `${fd.label} is required`; return null; }
                continue;
            }
            if (fd.type === 'number' || (fd.type === 'select' && fd.numeric)) v = Number(v);
            if (fd.type === 'checkbox') v = !!v;
            payload[fd.key] = v;
        }
        return payload;
    }

    submit() {
        const payload = this.buildPayload();
        if (!payload) return;
        this.isSaving = true;
        this.actionError = '';
        const obs = this.editing
            ? this.service.updateRecord(this.editing.id, payload)
            : this.service.createRecord(payload);
        obs.subscribe({
            next: () => {
                this.modalService.dismissAll();
                this.isSaving = false;
                this.populateGrid();
            },
            error: (err) => {
                this.actionError = err?.error?.message || err?.error?.title || 'Save failed';
                this.isSaving = false;
            }
        });
    }

    remove(row: any) {
        if (!confirm(`Delete "${row?.name || row?.code || row?.id}"?`)) return;
        this.isDeleting = true;
        this.service.deleteRecord(row.id).subscribe({
            next: () => { this.isDeleting = false; this.populateGrid(); },
            error: (err) => {
                this.actionError = err?.error?.message || 'Delete failed';
                this.isDeleting = false;
            }
        });
    }
}

const PLAN_TYPES = ['Daily', 'Weekly', 'Monthly', 'Quarterly', 'Yearly', 'Custom', 'Lease']
    .map(v => ({ value: v, label: v }));
const CATEGORIES = ['EvScooter', 'EvBike', 'Bike', 'Scooter', 'Car', 'Suv', 'Truck', 'Cab', 'TempoTraveller', 'Bus']
    .map(v => ({ value: v, label: v.replace(/([a-z])([A-Z])/g, '$1 $2') }));

@Component({
  selector: 'app-service-location-view',
    templateUrl: './master-data.html',
    providers: [ServiceLocationService],
    styles: [`:host{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;height:100%;}`],
  standalone: false
})
export class ServiceLocationView extends MasterDataViewBase {
    override config: MasterConfig = {
        subtitle: 'Service Locations',
        columns: [
            { headerName: 'Code', field: 'code', width: 90 },
            { headerName: 'Name', field: 'name' },
            { headerName: 'City', field: 'city', width: 110 },
            { headerName: 'Phone', field: 'phone', width: 120 },
            { headerName: 'Active', field: 'isActive', width: 80, kind: 'bool' }
        ],
        fields: [
            { key: 'code', label: 'Code', type: 'text' },
            { key: 'name', label: 'Name', type: 'text', required: true },
            { key: 'address', label: 'Address', type: 'textarea', required: true, fullWidth: true },
            { key: 'city', label: 'City', type: 'text', required: true },
            { key: 'phone', label: 'Phone', type: 'text' },
            { key: 'email', label: 'Email', type: 'text' },
            { key: 'latitude', label: 'Latitude', type: 'number' },
            { key: 'longitude', label: 'Longitude', type: 'number' },
            { key: 'operatingHours', label: 'Operating Hours', type: 'text', fullWidth: true },
            { key: 'isActive', label: 'Active', type: 'checkbox', defaultChecked: true }
        ]
    };

    constructor(
        public override activatedRoute: ActivatedRoute,
        public override service: ServiceLocationService,
        modalService: NgbModal
    ) { super(activatedRoute, service, modalService); }
}

@Component({
  selector: 'app-rental-plan-view',
    templateUrl: './master-data.html',
    providers: [RentalPlanService],
    styles: [`:host{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;height:100%;}`],
    standalone: false
})
export class RentalPlanView extends MasterDataViewBase {
    override config: MasterConfig = {
        subtitle: 'Rental Plans',
        lookup: 'vehicleModels',
        columns: [
            { headerName: 'Code', field: 'code', width: 90 },
            { headerName: 'Model', field: 'vehicleModelId', width: 140, format: (p: any) => this.modelName(p.value) },
            { headerName: 'Type', field: 'planType', width: 100, kind: 'enum' },
            { headerName: 'Duration', field: 'duration', width: 90 },
            { headerName: 'Rate', field: 'rate', width: 100 },
            { headerName: 'Deposit', field: 'securityDeposit', width: 100 },
            { headerName: 'Currency', field: 'currencyCode', width: 80 }
        ],
        fields: [
            { key: 'code', label: 'Code', type: 'text' },
            { key: 'vehicleModelId', label: 'Vehicle Model', type: 'select', lookup: 'vehicleModels', numeric: true, required: true },
            { key: 'planType', label: 'Plan Type', type: 'select', options: PLAN_TYPES, required: true },
            { key: 'duration', label: 'Duration', type: 'number', required: true },
            { key: 'rate', label: 'Rate', type: 'number', required: true },
            { key: 'securityDeposit', label: 'Security Deposit', type: 'number' },
            { key: 'includedMileageKm', label: 'Included Mileage (km)', type: 'number' },
            { key: 'excessMileageRate', label: 'Excess Mileage Rate', type: 'number' },
            { key: 'currencyCode', label: 'Currency', type: 'text', required: true },
            { key: 'includesDriver', label: 'Includes Driver', type: 'checkbox' },
            { key: 'energyIncluded', label: 'Energy Included', type: 'checkbox' },
            { key: 'includesMaintenance', label: 'Includes Maintenance', type: 'checkbox' },
            { key: 'includesInsurance', label: 'Includes Insurance', type: 'checkbox' },
            { key: 'sortOrder', label: 'Sort Order', type: 'number' }
        ]
    };

    constructor(
        public override activatedRoute: ActivatedRoute,
        public override service: RentalPlanService,
        modalService: NgbModal
    ) { super(activatedRoute, service, modalService); }
}

@Component({
  selector: 'app-rental-vehicle-model-view',
    templateUrl: './master-data.html',
    providers: [RentalVehicleModelService],
    styles: [`:host{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;height:100%;}`],
    standalone: false
})
export class RentalVehicleModelView extends MasterDataViewBase {
    override config: MasterConfig = {
        subtitle: 'Rental Vehicle Models',
        lookup: 'vehicleModels',
        columns: [
            { headerName: 'Rental Name', field: 'rentalName' },
            { headerName: 'Base Model', field: 'vehicleModelId', width: 140, format: (p: any) => this.modelName(p.value) },
            { headerName: 'Category', field: 'category', width: 110, kind: 'enum' },
            { headerName: 'Deposit', field: 'defaultSecurityDeposit', width: 100 },
            { headerName: 'Seats', field: 'seats', width: 70 },
            { headerName: 'AC', field: 'hasAc', width: 60, kind: 'bool' },
            { headerName: 'IoT', field: 'hasIot', width: 60, kind: 'bool' }
        ],
        fields: [
            { key: 'vehicleModelId', label: 'Base Vehicle Model', type: 'select', lookup: 'vehicleModels', numeric: true, required: true },
            { key: 'rentalName', label: 'Rental Name', type: 'text', required: true },
            { key: 'category', label: 'Category', type: 'select', options: CATEGORIES, required: true },
            { key: 'defaultSecurityDeposit', label: 'Default Security Deposit', type: 'number' },
            { key: 'seats', label: 'Seats', type: 'number' },
            { key: 'fuelType', label: 'Fuel Type', type: 'text' },
            { key: 'transmission', label: 'Transmission', type: 'text' },
            { key: 'luggageCapacity', label: 'Luggage Capacity', type: 'number' },
            { key: 'imageUrl', label: 'Image URL', type: 'text', fullWidth: true },
            { key: 'features', label: 'Features', type: 'textarea', fullWidth: true },
            { key: 'hasAc', label: 'Has AC', type: 'checkbox' },
            { key: 'hasIot', label: 'Has IoT', type: 'checkbox' },
            { key: 'requiresDriver', label: 'Requires Driver', type: 'checkbox' }
        ]
    };

    constructor(
        public override activatedRoute: ActivatedRoute,
        public override service: RentalVehicleModelService,
        modalService: NgbModal
    ) { super(activatedRoute, service, modalService); }
}

@Component({
  selector: 'app-ride-booking-type-view',
    templateUrl: './master-data.html',
    providers: [RideBookingTypeService],
    styles: [`:host{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;height:100%;}`],
    standalone: false
})
export class RideBookingTypeView extends MasterDataViewBase {
    override config: MasterConfig = {
        subtitle: 'Ride Booking Types',
        columns: [
            { headerName: 'Name', field: 'name' },
            { headerName: 'Code', field: 'code', width: 120 }
        ],
        fields: [
            { key: 'name', label: 'Name', type: 'text', required: true },
            { key: 'code', label: 'Code', type: 'text' }
        ]
    };

    constructor(
        public override activatedRoute: ActivatedRoute,
        public override service: RideBookingTypeService,
        modalService: NgbModal
    ) { super(activatedRoute, service, modalService); }
}
