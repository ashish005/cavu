import {Component, EventEmitter, OnInit, Output, TemplateRef, ViewChild} from "@angular/core";
import {CoreResponse} from "@app-global";
import {Agreement} from "../../../domains/customer.serializer";
import {CustomerService} from "../../../services/customer.service";

@Component({
    selector: 'app-customer-report-damage-ce',
    templateUrl: './templates/report-damage-ce.html',
    providers: [CustomerService],
    standalone: false
})
export class ReportDamageCeComponent implements OnInit {
    @Output() onOk: EventEmitter<any> = new EventEmitter<any>();
    @Output() onCancel: EventEmitter<any> = new EventEmitter<any>();
    @ViewChild('footerTemplate', { static: true }) footerTemplate!: TemplateRef<any>;

    reportDamageForm: any = {
        agreementId: '',
        category: '',
        description: '',
        photos: [],
        recoveryAmount: 0
    };
    activeAgreements: any[] = [];
    damageCategories = ['Body Panel', 'Headlight/Indicator', 'Side Mirror/Brake Lever', 'Charger/Battery', 'Tyre/Wheel', 'Seat/Chassis', 'Other'];
    isReporting = false;
    reportError: string = '';

    constructor(private customerService: CustomerService) {}

    ngOnInit() {
        this.customerService.getMyAgreements().subscribe({
            next: (resp: CoreResponse<Agreement[]>) => {
                this.activeAgreements = ((resp.entities || []) as any[]).filter(
                    a => a.agreementStatus === 'ACTIVE' && a.allottedVehicleId != null);
            }
        });
    }

    close() { this.onCancel.emit(null); }

    reportDamage() {
        if (!this.reportDamageForm.agreementId || !this.reportDamageForm.category || !this.reportDamageForm.description) {
            this.reportError = 'Please fill all required fields';
            return;
        }

        this.isReporting = true;
        this.reportError = '';

        this.customerService.reportDamage(this.reportDamageForm.agreementId, {
            category: this.reportDamageForm.category,
            description: this.reportDamageForm.description,
            recoveryAmount: Number(this.reportDamageForm.recoveryAmount) || 0,
            photos: this.reportDamageForm.photos.length ? JSON.stringify(this.reportDamageForm.photos) : null
        }).subscribe({
            next: () => {
                this.isReporting = false;
                this.onOk.emit({ refresh: true });
            },
            error: (err) => {
                this.reportError = err?.error?.message || err?.error?.title || 'Failed to report damage';
                this.isReporting = false;
            }
        });
    }

    onFileSelect(event: any) {
        const files = event.target.files;
        if (files && files.length > 0) {
            for (let i = 0; i < Math.min(files.length, 4); i++) {
                const reader = new FileReader();
                reader.onload = (e: any) => {
                    this.reportDamageForm.photos.push(e.target.result);
                };
                reader.readAsDataURL(files[i]);
            }
        }
    }
}
