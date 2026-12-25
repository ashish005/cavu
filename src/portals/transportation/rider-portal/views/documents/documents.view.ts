import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ViewExtender, ClientGrid, SharedService, ASIDE_CLASS, ASIDE_SIZE} from "@app-global";
import {Document} from "./documents.serializer";
import {RiderService} from "../../services/rider.service";
import {UploadDocumentCeComponent} from "./components/upload-document-ce.component";

@Component({
  selector: 'app-rider-documents',
  templateUrl: './documents.view.html',
  providers: [RiderService],
  styles: [`:host{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;height:100%;}`],
  standalone: false
})
export class DocumentsView extends ViewExtender<Document> implements OnInit {
  clientGrid = new ClientGrid();
  error: string | null = null;

  constructor(
    public override activatedRoute: ActivatedRoute,
    public override service: RiderService,
    private riderService: RiderService,
    public sharedService: SharedService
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
        this.clientGrid.setData(this.gridData);
        this.applyClientView();
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });
  }

  override ngOnDestroy() { super.ngOnDestroy(); }

  openUploadModal() {
    const popup = { header: { text: 'Upload KYC Document', desc: '' }, aside: ASIDE_CLASS.RIGHT, size: ASIDE_SIZE.W_50 };
    this.sharedService.showCustomPopup(UploadDocumentCeComponent, popup, {}).then(
      () => { this.sharedService.destroy(); this.populateGrid(); },
      () => { this.sharedService.destroy(); });
  }
}
