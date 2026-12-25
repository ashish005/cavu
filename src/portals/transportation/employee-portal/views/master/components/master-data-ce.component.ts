import {Component, EventEmitter, Input, Output, TemplateRef, ViewChild} from "@angular/core";
import type {MasterConfig, MasterField} from "../views/master-data.view";

@Component({
    selector: 'app-master-data-ce',
    templateUrl: './templates/master-data-ce.html',
    standalone: false
})
export class MasterDataCeComponent {
    @Input() config: MasterConfig;
    @Input() set data(val: any) { this.editing = val; }
    @Input() service: any;
    @Input() vehicleModels: any[] = [];
    @Output() onOk: EventEmitter<any> = new EventEmitter<any>();
    @Output() onCancel: EventEmitter<any> = new EventEmitter<any>();
    @ViewChild('footerTemplate', { static: true }) footerTemplate!: TemplateRef<any>;

    editing: any = null;
    form: any = {};
    actionError = '';
    isSaving = false;
    isDeleting = false;

    constructor() {
        this.form = this.blankForm();
    }

    ngOnInit() {
        if (this.editing) this.form = this.toForm(this.editing);
        else this.form = this.blankForm();
    }

    close() { this.onCancel.emit(null); }

    optionsFor(fd: MasterField) {
        if (fd.options) return fd.options;
        if (fd.lookup === 'vehicleModels') {
            return (this.vehicleModels || []).map(m => ({ value: String(m.id), label: m.name || `Model ${m.id}` }));
        }
        return [];
    }

    private blankForm(): any {
        const f: any = {};
        (this.config?.fields || []).forEach(fd => f[fd.key] = fd.type === 'checkbox' ? !!fd.defaultChecked : '');
        return f;
    }

    private toForm(row: any): any {
        const f = this.blankForm();
        (this.config?.fields || []).forEach(fd => {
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
        for (const fd of (this.config?.fields || [])) {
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
                this.isSaving = false;
                this.onOk.emit({ refresh: true });
            },
            error: (err) => {
                this.actionError = err?.error?.message || err?.error?.title || 'Save failed';
                this.isSaving = false;
            }
        });
    }

    remove() {
        if (!this.editing) return;
        if (!confirm(`Delete "${this.editing?.name || this.editing?.code || this.editing?.id}"?`)) return;
        this.isDeleting = true;
        this.service.deleteRecord(this.editing.id).subscribe({
            next: () => { this.isDeleting = false; this.onOk.emit({ refresh: true }); },
            error: (err) => {
                this.actionError = err?.error?.message || 'Delete failed';
                this.isDeleting = false;
            }
        });
    }
}
