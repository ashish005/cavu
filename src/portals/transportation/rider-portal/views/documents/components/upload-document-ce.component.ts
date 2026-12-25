import {Component, EventEmitter, OnInit, Output, TemplateRef, ViewChild} from "@angular/core";
import {RiderService} from "../../../services/rider.service";

@Component({
    selector: 'app-upload-document-ce',
    templateUrl: './templates/upload-document-ce.html',
    providers: [RiderService],
    standalone: false
})
export class UploadDocumentCeComponent implements OnInit {
    @Output() onOk: EventEmitter<any> = new EventEmitter<any>();
    @Output() onCancel: EventEmitter<any> = new EventEmitter<any>();
    @ViewChild('footerTemplate', { static: true }) footerTemplate!: TemplateRef<any>;

    uploadForm: any = {
        documentTypeId: '',
        documentNumber: '',
        frontPhoto: '',
        backPhoto: '',
        expiresAt: '',
        fieldValues: ''
    };
    documentTypes: any[] = [];
    isUploading = false;
    uploadError: string = '';

    constructor(private riderService: RiderService) {}

    ngOnInit() {
        this.riderService.getDocumentTypes().subscribe({
            next: (resp: any) => {
                const list = resp?.entities || resp?.data || (Array.isArray(resp) ? resp : []);
                this.documentTypes = list.map((t: any) => ({ id: t.id, name: t.name }));
            },
            error: () => { this.documentTypes = []; }
        });
    }

    close() { this.onCancel.emit(null); }

    onFileSelect(event: any, field: 'frontPhoto' | 'backPhoto') {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e: any) => {
                this.uploadForm[field] = e.target.result;
            };
            reader.readAsDataURL(file);
        }
    }

    uploadDocument() {
        if (!this.uploadForm.documentTypeId || !this.uploadForm.documentNumber) {
            this.uploadError = 'Document type and number are required';
            return;
        }

        this.isUploading = true;
        this.uploadError = '';

        const payload = {
            documentTypeId: this.uploadForm.documentTypeId,
            documentNumber: this.uploadForm.documentNumber,
            frontPhoto: this.uploadForm.frontPhoto,
            backPhoto: this.uploadForm.backPhoto,
            expiresAt: this.uploadForm.expiresAt ? new Date(this.uploadForm.expiresAt).toISOString().split('T')[0] : null,
            fieldValues: this.uploadForm.fieldValues
        };

        this.riderService.uploadDocument(payload).subscribe({
            next: () => {
                this.isUploading = false;
                this.onOk.emit({ refresh: true });
            },
            error: (err) => {
                this.uploadError = err?.error?.message || 'Upload failed';
                this.isUploading = false;
            }
        });
    }
}
