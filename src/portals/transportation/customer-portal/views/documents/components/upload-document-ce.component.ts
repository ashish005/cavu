import {Component, EventEmitter, OnInit, Output, TemplateRef, ViewChild} from "@angular/core";
import {CoreResponse} from "@app-global";
import {CustomerService} from "../../../services/customer.service";

@Component({
    selector: 'app-customer-upload-document-ce',
    templateUrl: './templates/upload-document-ce.html',
    providers: [CustomerService],
    standalone: false
})
export class UploadDocumentCeComponent implements OnInit {
    @Output() onOk: EventEmitter<any> = new EventEmitter<any>();
    @Output() onCancel: EventEmitter<any> = new EventEmitter<any>();
    @ViewChild('footerTemplate', { static: true }) footerTemplate!: TemplateRef<any>;

    documentTypes: any[] = [];
    uploadForm: any = {};
    isUploading = false;
    uploadError: string = '';

    constructor(private service: CustomerService) {}

    ngOnInit() {
        this.uploadForm = {
            documentTypeId: '',
            documentNumber: '',
            frontPhoto: '',
            backPhoto: '',
            expiresAt: '',
            fieldValues: ''
        };
        this.service.getDocumentTypes().subscribe({
            next: (resp: CoreResponse<any[]>) => {
                this.documentTypes = resp.entities || [];
            },
            error: () => { this.documentTypes = []; }
        });
    }

    close() { this.onCancel.emit(null); }

    submitUpload() {
        if (!this.uploadForm.documentTypeId || !this.uploadForm.documentNumber) {
            this.uploadError = 'Document type and number are required';
            return;
        }

        this.isUploading = true;
        this.uploadError = '';

        this.service.uploadDocument({
            documentTypeId: Number(this.uploadForm.documentTypeId),
            documentNumber: this.uploadForm.documentNumber,
            frontPhoto: this.uploadForm.frontPhoto || null,
            backPhoto: this.uploadForm.backPhoto || null,
            expiresAt: this.uploadForm.expiresAt ? this.uploadForm.expiresAt : null,
            fieldValues: this.uploadForm.fieldValues || null
        }).subscribe({
            next: () => {
                this.isUploading = false;
                this.onOk.emit({ refresh: true });
            },
            error: (err) => {
                this.uploadError = err?.error?.message || err?.error?.title || 'Upload failed';
                this.isUploading = false;
            }
        });
    }
}
