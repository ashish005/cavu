import {Component, OnInit, TemplateRef, ViewChild} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ViewExtender} from "@app-global";
import {Document} from "./documents.serializer";
import {RiderService} from "../../services/rider.service";
import {NgbModal} from "@ng-bootstrap/ng-bootstrap";

@Component({
  selector: 'app-rider-documents',
  templateUrl: './documents.view.html',
  providers: [RiderService],
  standalone: false
})
export class DocumentsView extends ViewExtender<Document> implements OnInit {
  @ViewChild('uploadDocumentModal') uploadDocumentModal: TemplateRef<any>;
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

  constructor(
    public override activatedRoute: ActivatedRoute,
    public override service: RiderService,
    private riderService: RiderService,
    private modalService: NgbModal
  ) {
    super(activatedRoute, service);
    this.gridOptions.header = { title: '', desc: '', add: false, refresh: true, edit: false, delete: false };
    this.gridOptions.columnDefs = [
      {headerName: 'Doc ID', field: 'id', width: 80},
      {headerName: 'Type', field: 'documentTypeName', width: 150},
      {headerName: 'Number', field: 'documentNumber', width: 150},
      {headerName: 'Status', field: 'status', width: 100,
        cellRenderer: (params: any) => {
          const status = params.value;
          const badgeClass = status === 'VERIFIED' ? 'badge bg-success' : 
                            status === 'PENDING' ? 'badge bg-warning' : 'badge bg-danger';
          return `<span class="${badgeClass}">${status}</span>`;
        }
      },
      {headerName: 'Front Photo', field: 'frontPhoto', width: 80,
        cellRenderer: (params: any) => params.value ? '<i class="fa fa-image text-success"></i>' : '<i class="fa fa-times text-muted"></i>'
      },
      {headerName: 'Back Photo', field: 'backPhoto', width: 80,
        cellRenderer: (params: any) => params.value ? '<i class="fa fa-image text-success"></i>' : '<i class="fa fa-times text-muted"></i>'
      },
      {headerName: 'Expires At', field: 'expiresAt', width: 130},
      {headerName: 'Created At', field: 'createdAt', width: 150}
    ];
  }

  ngOnInit() {
    this.populateGrid();
    this.loadDocumentTypes();
  }

  override moveToPage(_pager?: any) { this.populateGrid(); }

  override populateGrid() {
    this.isLoading = true;
    this.riderService.getMyDocuments().subscribe({
      next: (data: any) => {
        const list = Array.isArray(data) ? data : [];
        this.gridData = list.map((d: any) => new Document({
          id: d.id,
          orgUnitId: d.orgUnitId,
          renterId: d.renterId,
          identityVerificationId: d.identityVerificationId,
          documentTypeId: d.documentTypeId,
          documentTypeName: d.documentType?.name,
          documentNumber: d.documentNumber,
          frontPhoto: d.frontPhoto,
          backPhoto: d.backPhoto,
          expiresAt: d.expiresAt,
          fieldValues: d.fieldValues,
          status: (d.status || '').toString().toUpperCase(),
          createdAt: d.createdAt
        }));
        this.gridOptions.total = this.gridData.length;
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });
  }

  override ngOnDestroy() { super.ngOnDestroy(); }

  loadDocumentTypes() {
    this.riderService.getDocumentTypes().subscribe({
      next: (resp: any) => {
        const list = resp?.entities || resp?.data || (Array.isArray(resp) ? resp : []);
        this.documentTypes = list.map((t: any) => ({ id: t.id, name: t.name }));
      },
      error: () => { this.documentTypes = []; }
    });
  }

  openUploadModal() {
    this.uploadForm = {
      documentTypeId: '',
      documentNumber: '',
      frontPhoto: '',
      backPhoto: '',
      expiresAt: '',
      fieldValues: ''
    };
    this.uploadError = '';
    this.modalService.open(this.uploadDocumentModal, { size: 'lg', centered: true });
  }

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
        this.modalService.dismissAll();
        this.refreshGrid();
        this.isUploading = false;
      },
      error: (err) => {
        this.uploadError = err?.error?.message || 'Upload failed';
        this.isUploading = false;
      }
    });
  }
}