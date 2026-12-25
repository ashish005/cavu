import {Component, EventEmitter, Input, Output, TemplateRef, ViewChild} from "@angular/core";
import {RentalPaymentService} from "../services/agreement.service";

@Component({
    selector: 'app-payment-record-ce',
    templateUrl: './templates/payment-record-ce.html',
    standalone: false
})
export class PaymentRecordCeComponent {
    @Input() set data(val: any) { this.selected = val; }
    @Output() onOk: EventEmitter<any> = new EventEmitter<any>();
    @Output() onCancel: EventEmitter<any> = new EventEmitter<any>();
    @ViewChild('footerTemplate', { static: true }) footerTemplate!: TemplateRef<any>;

    selected: any = null;
    actionError = '';
    isSaving = false;

    constructor(private service: RentalPaymentService) {}

    close() { this.onCancel.emit(null); }

    submitRecordCash() {
        if (!this.selected) return;
        this.isSaving = true;
        this.actionError = '';
        this.service.recordCash(this.selected.id).subscribe({
            next: () => { this.isSaving = false; this.onOk.emit({ refresh: true }); },
            error: (err) => {
                this.actionError = err?.error?.message || err?.error?.title || 'Record cash failed';
                this.isSaving = false;
            }
        });
    }
}
