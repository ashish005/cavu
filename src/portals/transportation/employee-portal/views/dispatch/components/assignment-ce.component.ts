import {Component, EventEmitter, OnInit, Output, TemplateRef, ViewChild} from "@angular/core";
import {VehicleAssignmentService, DispatchLookupService} from "../services/dispatch.service";

@Component({
    selector: 'app-assignment-ce',
    templateUrl: './templates/assignment-ce.html',
    standalone: false
})
export class AssignmentCeComponent implements OnInit {
    @Output() onOk: EventEmitter<any> = new EventEmitter<any>();
    @Output() onCancel: EventEmitter<any> = new EventEmitter<any>();
    @ViewChild('footerTemplate', { static: true }) footerTemplate!: TemplateRef<any>;

    drivers: any[] = [];
    vehicles: any[] = [];
    shifts: any[] = [];
    createForm: any = {};
    actionError = '';
    isSaving = false;

    constructor(private service: VehicleAssignmentService, private lookups: DispatchLookupService) {}

    ngOnInit() {
        this.createForm = { vehicleId: '', driverId: '', transportShiftId: '', validFrom: '', validTill: '', isDirectRider: false, hasRideProvider: false };
        const u = (r: any) => Array.isArray(r) ? r : (r?.entities || r?.data || []);
        this.lookups.drivers().subscribe(r => this.drivers = u(r));
        this.lookups.vehicles().subscribe(r => this.vehicles = u(r));
        this.lookups.shifts().subscribe(r => this.shifts = u(r));
    }

    close() { this.onCancel.emit(null); }

    submitCreate() {
        const f = this.createForm;
        if (!f.vehicleId || !f.driverId || !f.transportShiftId || !f.validFrom || !f.validTill) {
            this.actionError = 'Vehicle, driver, shift and validity dates are required';
            return;
        }
        this.isSaving = true;
        this.actionError = '';
        this.service.createAssignment({
            vehicleId: Number(f.vehicleId),
            driverId: f.driverId,
            transportShiftId: Number(f.transportShiftId),
            validFrom: f.validFrom,
            validTill: f.validTill,
            isDirectRider: !!f.isDirectRider,
            hasRideProvider: !!f.hasRideProvider
        }).subscribe({
            next: () => { this.isSaving = false; this.onOk.emit({ refresh: true }); },
            error: (err) => {
                this.actionError = err?.error?.message || err?.error?.title || 'Create failed';
                this.isSaving = false;
            }
        });
    }
}
