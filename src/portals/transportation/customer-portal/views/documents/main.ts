import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ViewExtender, ClientGrid, SharedService, ASIDE_CLASS, ASIDE_SIZE} from "@app-global";
import {CoreResponse} from "@app-global";
import {Document} from "../../domains/customer.serializer";
import {CustomerService} from "../../services/customer.service";
import {UploadDocumentCeComponent} from "./components/upload-document-ce.component";

@Component({
  selector: 'app-customer-documents',
  templateUrl: './main.html', styles: [`:host{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;height:100%;}`],
  standalone: false,
  providers: [CustomerService]
})
export class DocumentsView extends ViewExtender<Document> implements OnInit {
  loading = false;
  error: string | null = null;

  clientGrid = new ClientGrid();

  constructor(public override activatedRoute: ActivatedRoute,
              public override service: CustomerService,
              public sharedService: SharedService) {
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
  }

    applyClientView() {
    if (!this.clientGrid.searchable.length) {
      this.clientGrid.searchable = (this.gridOptions?.columnDefs || []).map((c: any) => c.field).filter(Boolean);
    }
    const v = this.clientGrid.view();
    this.gridData = v.rows;
    this.gridOptions.total = v.total;
  }

  override applyFilters() { this.clientGrid.page = 1; this.applyClientView(); }
  override resetFilters() { this.clientGrid.reset(); this.applyClientView(); }
  override moveToPage(pager?: any) { this.clientGrid.applyPager(pager); this.applyClientView(); }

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
        this.clientGrid.setData(this.gridData);
        this.applyClientView();
        this.error = null;
      },
      error: (err: any) => {
        this.loading = false;
        this.isLoading = false;
        this.error = err?.error?.error_description || err?.message || 'Failed to load documents';
      }
    });
  }

  uploadDocument() {
    const popup = { header: { text: 'Upload Document', desc: '' }, aside: ASIDE_CLASS.RIGHT, size: ASIDE_SIZE.W_50 };
    this.sharedService.showCustomPopup(UploadDocumentCeComponent, popup, {}).then(
      () => { this.sharedService.destroy(); this.populateGrid(); },
      () => { this.sharedService.destroy(); });
  }
}
