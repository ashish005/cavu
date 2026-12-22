import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ViewExtender, ClientGrid} from "@app-global";
import {KycService} from "../services/kyc.service";

const VERIFICATION_STATUS: any = { 1: 'Pending', 2: 'Verified', 3: 'Rejected', 4: 'Expired' };
const DOC_STATUS: any = { 1: 'Pending', 2: 'Verified', 3: 'Rejected', 4: 'Expired' };

@Component({
  selector: 'app-kyc-manage',
  templateUrl: './kyc-manage.html',
  providers: [KycService],
  styles: [`:host{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;height:100%;}`],
  standalone: false
})
export class KycManageView extends ViewExtender<any> implements OnInit {
  loading = false;
  error: string | null = null;
  actionError = '';
  isSaving = false;
  search = '';
  clientGrid = new ClientGrid([], 'identityVerificationStatus');

  selected: any = null;
  verification: any = null;
  documents: any[] = [];
  rejectDocId: number | null = null;
  rejectReason = '';

  constructor(
    public override activatedRoute: ActivatedRoute,
    public override service: KycService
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
        this.clientGrid.setData(Array.isArray(data) ? data : []);
        this.applyClientView();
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

  applyClientView() {
    const v = this.clientGrid.view();
    this.gridData = v.rows;
    this.gridOptions.total = v.total;
  }

  override applyFilters() { this.clientGrid.page = 1; this.applyClientView(); }
  override resetFilters() { this.clientGrid.reset(); this.search = ''; this.populateGrid(); }
  override moveToPage(pager?: any) { this.clientGrid.applyPager(pager); this.applyClientView(); }

  searchRiders() { this.populateGrid(); }

  review(row: any) {
    this.selected = row;
    this.verification = null;
    this.documents = [];
    this.rejectDocId = null;
    this.actionError = '';
    this.loadVerification();
  }

  private loadVerification() {
    this.service.verification(this.selected.id).subscribe({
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
    this.loadVerification();
    this.populateGrid();
  }

  initials(r: any): string {
    return ((r?.name || '?').trim().split(/\s+/).slice(0, 2).map((w: string) => w[0]).join('') || '?').toUpperCase();
  }

  kycLabel(r: any): string {
    const s = r?.identityVerificationStatus;
    if (s === 2 || s === 'Verified' || s === '2') return 'Verified';
    if (s === 3 || s === 'Rejected' || s === '3') return 'Rejected';
    if (s === 4 || s === 'Expired' || s === '4') return 'Expired';
    return 'Pending';
  }
}
