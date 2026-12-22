import {Component, OnInit, TemplateRef, ViewChild} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ViewExtender} from "@app-global";
import {KycService} from "../services/kyc.service";
import {NgbModal} from "@ng-bootstrap/ng-bootstrap";

const VERIFICATION_STATUS: any = { 1: 'Pending', 2: 'Verified', 3: 'Rejected', 4: 'Expired' };
const DOC_STATUS: any = { 1: 'Pending', 2: 'Verified', 3: 'Rejected', 4: 'Expired' };

@Component({
  selector: 'app-kyc-manage',
  templateUrl: './kyc-manage.html',
  providers: [KycService],
  standalone: false
})
export class KycManageView extends ViewExtender<any> implements OnInit {
  @ViewChild('reviewModal') reviewModal!: TemplateRef<any>;

  loading = false;
  error: string | null = null;
  actionError = '';
  isSaving = false;
  search = '';

  selected: any = null;
  verification: any = null;
  documents: any[] = [];
  rejectDocId: number | null = null;
  rejectReason = '';

  constructor(
    public override activatedRoute: ActivatedRoute,
    public override service: KycService,
    private modalService: NgbModal
  ) {
    super(activatedRoute, service);
    this.gridOptions.header = { title: '', desc: '', add: false, refresh: true, edit: false, delete: false };
    this.gridOptions.columnDefs = [
      {headerName: 'Name', field: 'name', width: 160},
      {headerName: 'Mobile', field: 'mobileNo', width: 120},
      {headerName: 'Email', field: 'emailId', width: 180},
      {headerName: 'City', field: 'city', width: 110},
      {headerName: 'Registered', field: 'registrationDate', width: 130},
      {headerName: 'KYC Status', field: 'identityVerificationStatus', width: 120,
        cellRenderer: (p: any) => this.badge(VERIFICATION_STATUS[p.value] || p.value || 'Pending')},
      {headerName: 'Pending Docs', field: 'pendingDocuments', width: 110,
        cellRenderer: (p: any) => p.value > 0 ? `<span class="badge bg-warning">${p.value}</span>` : '<span class="badge bg-success">0</span>'},
      {headerName: 'Bg Check', field: 'backgroundCheckDone', width: 100,
        cellRenderer: (p: any) => p.value ? '<i class="fa fa-check text-success"></i>' : '<i class="fa fa-times text-muted"></i>'}
    ];
  }

  ngOnInit() { this.populateGrid(); }

  badge(s: string) {
    const cls = s === 'Verified' ? 'badge bg-success'
      : s === 'Pending' ? 'badge bg-warning'
      : s === 'Rejected' || s === 'Expired' ? 'badge bg-danger'
      : 'badge bg-secondary';
    return `<span class="${cls}">${s}</span>`;
  }

  override populateGrid() {
    this.loading = true;
    this.service.listAll(this.search || undefined).subscribe({
      next: (data: any) => {
        this.gridData = Array.isArray(data) ? data : [];
        this.gridOptions.total = this.gridData.length;
        this.loading = false;
        this.isLoading = false;
        this.error = null;
      },
      error: (err: any) => {
        this.loading = false;
        this.isLoading = false;
        this.error = err?.error?.message || err?.message || 'Failed to load riders';
      }
    });
  }

  override moveToPage(_pager?: any) { this.populateGrid(); }

  searchRiders() { this.populateGrid(); }

  review(row: any) {
    this.selected = row;
    this.verification = null;
    this.documents = [];
    this.rejectDocId = null;
    this.actionError = '';
    this.modalService.open(this.reviewModal, { size: 'lg', centered: true });
    this.service.verification(row.id).subscribe({
      next: (resp: any) => {
        this.verification = resp?.verification || null;
        this.documents = resp?.documents || [];
      },
      error: (err) => {
        this.actionError = err?.error?.message || 'Failed to load verification';
      }
    });
  }

  docStatus(id: any) { return DOC_STATUS[id] || id || 'Pending'; }

  verify(doc: any) {
    this.isSaving = true;
    this.actionError = '';
    this.service.verifyDocument(this.selected.id, doc.id).subscribe({
      next: () => { this.isSaving = false; this.reloadVerification(); },
      error: (err) => { this.actionError = err?.error?.message || 'Verify failed'; this.isSaving = false; }
    });
  }

  askReject(doc: any) {
    this.rejectDocId = doc.id;
    this.rejectReason = '';
  }

  submitReject() {
    if (this.rejectDocId == null) return;
    this.isSaving = true;
    this.actionError = '';
    this.service.rejectDocument(this.selected.id, this.rejectDocId, this.rejectReason).subscribe({
      next: () => { this.isSaving = false; this.rejectDocId = null; this.reloadVerification(); },
      error: (err) => { this.actionError = err?.error?.message || 'Reject failed'; this.isSaving = false; }
    });
  }

  toggleBackgroundCheck() {
    if (!this.verification) return;
    this.isSaving = true;
    this.service.setBackgroundCheck(this.selected.id, !this.verification.backgroundCheckDone).subscribe({
      next: () => { this.isSaving = false; this.reloadVerification(); },
      error: (err) => { this.actionError = err?.error?.message || 'Update failed'; this.isSaving = false; }
    });
  }

  private reloadVerification() {
    this.service.verification(this.selected.id).subscribe({
      next: (resp: any) => {
        this.verification = resp?.verification || null;
        this.documents = resp?.documents || [];
        this.populateGrid();
      }
    });
  }
}
