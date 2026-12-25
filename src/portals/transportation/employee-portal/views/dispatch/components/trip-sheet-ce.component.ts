import {Component, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild} from "@angular/core";
import {TripSheetService, DispatchLookupService} from "../services/dispatch.service";

@Component({
    selector: 'app-trip-sheet-ce',
    templateUrl: './templates/trip-sheet-ce.html',
    standalone: false
})
export class TripSheetCeComponent implements OnInit {
    @Input() mode: 'detail' | 'start' | 'complete' = 'detail';
    @Input() set data(val: any) { this.sheet = val; }
    @Output() onOk: EventEmitter<any> = new EventEmitter<any>();
    @Output() onCancel: EventEmitter<any> = new EventEmitter<any>();
    @ViewChild('footerTemplate', { static: true }) footerTemplate!: TemplateRef<any>;

    view: 'detail' | 'start' | 'complete' = 'detail';
    sheet: any = null;
    drivers: any[] = [];
    vehicles: any[] = [];
    lineHeads: any[] = [];
    startForm: any = {};
    completeForm: any = { lines: [] as any[] };
    actionError = '';
    isSaving = false;

    constructor(private trips: TripSheetService, private lookups: DispatchLookupService) {}

    ngOnInit() {
        this.view = this.mode === 'complete' && !this.sheet ? 'detail' : this.mode;
        const u = (r: any) => Array.isArray(r) ? r : (r?.entities || r?.data || []);
        this.lookups.drivers().subscribe(r => this.drivers = u(r));
        this.lookups.vehicles().subscribe(r => this.vehicles = u(r));
        this.lookups.lineHeads().subscribe(r => this.lineHeads = u(r));
        if (this.view === 'complete') this.resetCompleteForm();
        else if (this.view === 'start') this.resetStartForm();
    }

    close() { this.onCancel.emit(null); }

    pendingLines(sheet: any): any[] {
        return (sheet?.lines || []).filter((l: any) => l.approvalStatus !== 'Approved');
    }

    reload() {
        if (!this.sheet?.id) return;
        this.trips.getTrip(this.sheet.id).subscribe({
            next: (s: any) => { this.sheet = s; }
        });
    }

    lineAction(line: any, approve: boolean) {
        this.isSaving = true;
        this.actionError = '';
        const obs = approve ? this.trips.approveLine(line.id) : this.trips.rejectLine(line.id);
        obs.subscribe({
            next: () => { this.isSaving = false; this.reload(); },
            error: (err) => { this.actionError = err?.error?.message || 'Line action failed'; this.isSaving = false; }
        });
    }

    openComplete() {
        this.resetCompleteForm();
        this.actionError = '';
        this.view = 'complete';
    }

    private resetStartForm() {
        this.startForm = { bookingId: '', driverId: '', vehicleId: '', operatorId: '', fromDate: '', fromMeterReading: '' };
    }

    private resetCompleteForm() {
        this.completeForm = {
            tillMeterReading: '', tillDate: '',
            lines: [{ tripSheetLineHeadId: '', amount: '', measurementValue: '' }]
        };
    }

    addLine() {
        this.completeForm.lines.push({ tripSheetLineHeadId: '', amount: '', measurementValue: '' });
    }

    removeLine(i: number) {
        this.completeForm.lines.splice(i, 1);
    }

    submitStart() {
        const f = this.startForm;
        if ((!f.bookingId && (!f.driverId || !f.vehicleId)) || !f.fromDate || f.fromMeterReading === '') {
            this.actionError = 'Provide booking ID, or driver + vehicle, plus start date and meter reading';
            return;
        }
        this.isSaving = true;
        this.actionError = '';
        this.trips.start({
            bookingId: f.bookingId ? Number(f.bookingId) : null,
            driverId: f.driverId || null,
            vehicleId: f.vehicleId ? Number(f.vehicleId) : null,
            operatorId: f.operatorId ? Number(f.operatorId) : null,
            fromDate: new Date(f.fromDate).toISOString(),
            fromMeterReading: Number(f.fromMeterReading)
        }).subscribe({
            next: () => { this.isSaving = false; this.onOk.emit({ refresh: true }); },
            error: (err) => {
                this.actionError = err?.error?.message || err?.error?.title || 'Start failed';
                this.isSaving = false;
            }
        });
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
        this.trips.complete(this.sheet.id, {
            tillMeterReading: Number(f.tillMeterReading),
            tillDate: new Date(f.tillDate).toISOString(),
            lines
        }).subscribe({
            next: () => { this.isSaving = false; this.onOk.emit({ refresh: true }); },
            error: (err) => {
                this.actionError = err?.error?.message || err?.error?.title || 'Complete failed';
                this.isSaving = false;
            }
        });
    }
}
