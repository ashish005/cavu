import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ViewExtender, SharedService, ASIDE_CLASS, ASIDE_SIZE} from "@app-global";
import {AgreementService, AgreementLookupService} from "../services/agreement.service";
import {ClientGrid} from "@app-global";
import {AgreementCeComponent} from "../components/agreement-ce.component";

@Component({
  selector: 'app-agreement-manage',
  templateUrl: './agreement-manage.html',
  providers: [AgreementService, AgreementLookupService],
  styles: [`:host{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;height:100%;}`],
  standalone: false
})
export class AgreementManageView extends ViewExtender<any> implements OnInit {
  loading = false;
  error: string | null = null;
  clientGrid = new ClientGrid(['agreementRef','renterId','allottedRegNumber','agreementStatus','paymentStatus','modelName'], 'agreementStatus');

  constructor(
    public override activatedRoute: ActivatedRoute,
    public override service: AgreementService,
    public sharedService: SharedService
  ) {
    super(activatedRoute, service);
    this.gridOptions.header = { title: '', desc: '', add: false, refresh: true, edit: false, delete: false };
    this.gridOptions.columnDefs = [
      {headerName: 'ID', field: 'id', width: 70},
      {headerName: 'Ref', field: 'agreementRef', width: 110},
      {headerName: 'Renter', field: 'renterId', width: 130,
        valueFormatter: (p: any) => (p.value || '').slice(0, 8)},
      {headerName: 'Vehicle', field: 'allottedRegNumber', width: 110},
      {headerName: 'Agreement', field: 'agreementStatus', width: 110,
        cellRenderer: (p: any) => this.badge(p.value)},
      {headerName: 'Payment', field: 'paymentStatus', width: 110,
        cellRenderer: (p: any) => this.badge(p.value)},
      {headerName: 'Total Payable', field: 'totalPayable', width: 120,
        valueFormatter: (p: any) => p.value != null ? Number(p.value).toLocaleString('en-IN') : '—'},
      {headerName: 'Agreement Date', field: 'agreementDate', width: 130},
      {headerName: 'Expires', field: 'expiryAt', width: 130}
    ];
  }

  ngOnInit() {
    this.populateGrid();
  }

  badge(v: any) {
    const s = (v || 'Unknown').toString();
    const cls = s === 'Active' || s === 'Success' || s === 'Confirmed' ? 'badge bg-success'
      : s === 'Pending' ? 'badge bg-warning'
      : s === 'Failed' || s === 'Cancelled' || s === 'Terminated' ? 'badge bg-danger'
      : 'badge bg-secondary';
    return `<span class="${cls}">${s}</span>`;
  }

  override populateGrid() {
    this.loading = true;
    (this.service as AgreementService).listAll().subscribe({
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
        this.error = err?.error?.message || err?.message || 'Failed to load agreements';
      }
    });
  }

  applyClientView() {
    const v = this.clientGrid.view();
    this.gridData = v.rows;
    this.gridOptions.total = v.total;
  }

  override applyFilters() { this.clientGrid.page = 1; this.applyClientView(); }
  override resetFilters() { this.clientGrid.reset(); this.applyClientView(); }
  override moveToPage(pager?: any) { this.clientGrid.applyPager(pager); this.applyClientView(); }

  openCreate() {
    this.showPopup('create', null, 'New Rental Agreement', ASIDE_SIZE.W_75);
  }

  onRowClick(row: any) {
    this.showPopup('action', row, `Agreement #${row?.id || ''}`, ASIDE_SIZE.W_50);
  }

  showPopup(mode: string, data: any, title: string, size: string = ASIDE_SIZE.W_50) {
    const popup = { header: { text: title, desc: data?.agreementStatus || '' }, aside: ASIDE_CLASS.RIGHT, size };
    const inputData: any = { mode, data };
    this.sharedService.showCustomPopup(AgreementCeComponent, popup, inputData).then(
      () => { this.sharedService.destroy(); this.populateGrid(); },
      () => { this.sharedService.destroy(); });
  }
}
