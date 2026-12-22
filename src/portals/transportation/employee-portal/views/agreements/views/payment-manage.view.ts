import {Component, OnInit, TemplateRef, ViewChild} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ViewExtender} from "@app-global";
import {RentalPaymentService} from "../services/agreement.service";
import {NgbModal} from "@ng-bootstrap/ng-bootstrap";
import {ClientGrid} from "@app-global";

@Component({
  selector: 'app-payment-manage',
  templateUrl: './payment-manage.html',
  providers: [RentalPaymentService],
  styles: [`:host{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;height:100%;}`],
  standalone: false
})
export class PaymentManageView extends ViewExtender<any> implements OnInit {
  @ViewChild('recordModal') recordModal!: TemplateRef<any>;

  loading = false;
  error: string | null = null;
  actionError = '';
  isSaving = false;
  clientGrid = new ClientGrid(['transactionId','mode','status','vehicleNumber','type'], 'status');
  selected: any = null;

  constructor(
    public override activatedRoute: ActivatedRoute,
    public override service: RentalPaymentService,
    private modalService: NgbModal
  ) {
    super(activatedRoute, service);
    this.gridOptions.header = { title: '', desc: '', add: false, refresh: true, edit: false, delete: false };
    this.gridOptions.columnDefs = [
      {headerName: 'ID', field: 'id', width: 70},
      {headerName: 'Transaction', field: 'transactionId', width: 150},
      {headerName: 'Type', field: 'type', width: 110},
      {headerName: 'Mode', field: 'mode', width: 110},
      {headerName: 'Amount', field: 'amount', width: 110,
        valueFormatter: (p: any) => p.value != null ? Number(p.value).toLocaleString('en-IN') : '—'},
      {headerName: 'Status', field: 'status', width: 110,
        cellRenderer: (p: any) => this.badge(p.value)},
      {headerName: 'Vehicle', field: 'vehicleNumber', width: 110},
      {headerName: 'Processed At', field: 'processedAt', width: 150}
    ];
  }

  ngOnInit() { this.populateGrid(); }

  badge(v: any) {
    const s = (v || 'Unknown').toString();
    const cls = s === 'Success' ? 'badge bg-success'
      : s === 'Pending' ? 'badge bg-warning'
      : s === 'Failed' || s === 'Cancelled' ? 'badge bg-danger'
      : 'badge bg-secondary';
    return `<span class="${cls}">${s}</span>`;
  }

  override populateGrid() {
    this.loading = true;
    (this.service as RentalPaymentService).listAll().subscribe({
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
        this.error = err?.error?.message || err?.message || 'Failed to load payments';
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

  onRowClick(row: any) {
    if (row?.status !== 'Pending') return;
    this.selected = row;
    this.actionError = '';
    this.modalService.open(this.recordModal, { size: 'md', centered: true });
  }

  submitRecordCash() {
    if (!this.selected) return;
    this.isSaving = true;
    this.actionError = '';
    (this.service as RentalPaymentService).recordCash(this.selected.id).subscribe({
      next: () => {
        this.modalService.dismissAll();
        this.isSaving = false;
        this.populateGrid();
      },
      error: (err) => {
        this.actionError = err?.error?.message || err?.error?.title || 'Record cash failed';
        this.isSaving = false;
      }
    });
  }
}
