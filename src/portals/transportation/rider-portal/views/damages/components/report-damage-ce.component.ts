import {Component, EventEmitter, OnInit, Output, TemplateRef, ViewChild} from "@angular/core";
import {RiderService} from "../../../services/rider.service";

@Component({
    selector: 'app-report-damage-ce',
    templateUrl: './templates/report-damage-ce.html',
    providers: [RiderService],
    standalone: false
})
export class ReportDamageCeComponent implements OnInit {
    @Output() onOk: EventEmitter<any> = new EventEmitter<any>();
    @Output() onCancel: EventEmitter<any> = new EventEmitter<any>();
    @ViewChild('footerTemplate', { static: true }) footerTemplate!: TemplateRef<any>;

    reportDamageForm: any = {
        rentalId: '',
        category: '',
        description: '',
        photos: [],
        damageAmount: 0,
        recoveryAmount: 0
    };
    activeRentals: any[] = [];
    damageCategories = ['Body Panel', 'Headlight/Indicator', 'Side Mirror/Brake Lever', 'Charger/Battery', 'Tyre/Wheel', 'Seat/Chassis', 'Other'];
    isReporting = false;
    reportError: string = '';

    constructor(private riderService: RiderService) {}

    ngOnInit() {
        this.riderService.getMyAgreements().subscribe({
            next: (data: any) => { this.activeRentals = data || []; }
        });
    }

    close() { this.onCancel.emit(null); }

    reportDamage() {
        if (!this.reportDamageForm.rentalId || !this.reportDamageForm.category || !this.reportDamageForm.description) {
            this.reportError = 'Please fill all required fields';
            return;
        }

        this.isReporting = true;
        this.reportError = '';

        this.riderService.reportDamage(this.reportDamageForm.rentalId, {
            category: this.reportDamageForm.category,
            description: this.reportDamageForm.description,
            photos: this.reportDamageForm.photos,
            damageAmount: this.reportDamageForm.damageAmount,
            recoveryAmount: this.reportDamageForm.recoveryAmount
        }).subscribe({
            next: () => {
                this.isReporting = false;
                this.onOk.emit({ refresh: true });
            },
            error: (err) => {
                this.reportError = err?.error?.message || 'Failed to report damage';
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
