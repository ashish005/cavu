import {Component, OnInit, TemplateRef, ViewChild} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ViewExtender} from "@app-global";
import {CoreResponse} from "@app-global";
import {Document} from "../../domains/customer.serializer";
import {CustomerService} from "../../services/customer.service";
import {NgbModal} from "@ng-bootstrap/ng-bootstrap";

@Component({
  selector: 'app-customer-documents',
  templateUrl: './main.html', standalone: false,
  providers: [CustomerService]
})
export class DocumentsView extends ViewExtender<Document> implements OnInit {
  @ViewChild('uploadDocumentModal') uploadDocumentModal: TemplateRef<any>;
  loading = false;
  error: string | null = null;
  documentTypes: any[] = [];
  uploadForm: any = {};
  isUploading = false;
  uploadError: string = '';

  constructor(public override activatedRoute: ActivatedRoute,
              public override service: CustomerService,
              private modalService: NgbModal) {
    super(activatedRoute, service);
    this.gridOptions.header = { title: '', desc: '', add: false, refresh: true, edit: false, delete: false };
    this.gridOptions.columnDefs = [
      {headerName: 'Document Type', field: 'documentTypeName', width: 150},
      {headerName: 'Document Number', field: 'documentNumber', width: 150},
      {headerName: 'Status', field: 'status', width: 100,
        cellRenderer: (params: any) => {
          const status = (params.value || '').toUpperCase();
          const badgeClass = status === 'VERIFIED' ? 'badge bg-success' :
                            status === 'PENDING' ? 'badge bg-warning' : 'badge bg-danger';
          return `<span class="${badgeClass}">${status || '—'}</span>`;
        }
      },
      {headerName: 'Expires At', field: 'expiresAt', width: 150},
      {headerName: 'Verified By', field: 'verifiedBy', width: 120}
    ];
  }

  ngOnInit() {
    this.populateGrid();
    this.loadDocumentTypes();
  }

  override moveToPage(_pager?: any) { this.populateGrid(); }

  override populateGrid() {
    this.loading = true;
    this.service.getMyDocuments().subscribe({
      next: (resp: CoreResponse<Document[]>) => {
        this.loading = false;
        this.isLoading = false;
        this.gridData = (resp.entities || []).map((d: any) => new Document({
          ...d,
          documentTypeName: d.documentType?.name ?? d.documentTypeName,
          status: (d.status || '').toString().toUpperCase()
        }));
        this.gridOptions.total = this.gridData.length;
        this.error = null;
      },
      error: (err: any) => {
        this.loading = false;
        this.isLoading = false;
        this.error = err?.error?.error_description || err?.message || 'Failed to load documents';
      }
    });
  }

  loadDocumentTypes() {
    this.service.getDocumentTypes().subscribe({
      next: (resp: CoreResponse<any[]>) => {
        this.documentTypes = resp.entities || [];
      },
      error: () => { this.documentTypes = []; }
    });
  }

  uploadDocument() {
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
        this.modalService.dismissAll();
        this.populateGrid();
        this.isUploading = false;
      },
      error: (err) => {
        this.uploadError = err?.error?.message || err?.error?.title || 'Upload failed';
        this.isUploading = false;
      }
    });
  }
}
