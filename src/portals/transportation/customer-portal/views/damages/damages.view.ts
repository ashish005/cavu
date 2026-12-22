import {Component, OnInit, TemplateRef, ViewChild} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ViewExtender, ClientGrid} from "@app-global";
import {CoreResponse} from "@app-global";
import {Damage, Agreement} from "../../domains/customer.serializer";
import {CustomerService} from "../../services/customer.service";
import {NgbModal} from "@ng-bootstrap/ng-bootstrap";

@Component({
  selector: 'app-customer-damages',
  templateUrl: './damages.view.html', styles: [`:host{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;height:100%;}`],
  standalone: false,
  providers: [CustomerService]
})
export class DamagesView extends ViewExtender<Damage> implements OnInit {
  @ViewChild('reportDamageModal') reportDamageModal: TemplateRef<any>;
  reportDamageForm: any = {
    agreementId: '',
    category: '',
    description: '',
    photos: [],
    recoveryAmount: 0
  };
  activeAgreements: any[] = [];
  damageCategories = ['Body Panel', 'Headlight/Indicator', 'Side Mirror/Brake Lever', 'Charger/Battery', 'Tyre/Wheel', 'Seat/Chassis', 'Other'];
  isReporting = false;
  reportError: string = '';

  clientGrid = new ClientGrid();
  error: string | null = null;

  constructor(
    public override activatedRoute: ActivatedRoute,
    public override service: CustomerService,
    private customerService: CustomerService,
    private modalService: NgbModal
  ) {
    super(activatedRoute, service);
    this.gridOptions.header = { title: '', desc: '', add: false, refresh: true, edit: false, delete: false };
    this.gridOptions.columnDefs = [
      {headerName: 'Damage Ref', field: 'damageRef', width: 130},
      {headerName: 'Vehicle', field: 'registrationNumber', width: 120},
      {headerName: 'Category', field: 'category', width: 150},
      {headerName: 'Description', field: 'description', width: 220},
      {headerName: 'Damage Amt', field: 'damageAmount', width: 110,
        cellRenderer: (params: any) => `₹${params.value?.toLocaleString('en-IN') || '—'}`},
      {headerName: 'Recovery Amt', field: 'recoveryAmount', width: 110,
        cellRenderer: (params: any) => `₹${params.value?.toLocaleString('en-IN') || '—'}`},
      {headerName: 'Paid Amt', field: 'paidAmount', width: 100,
        cellRenderer: (params: any) => `₹${params.value?.toLocaleString('en-IN') || '—'}`},
      {headerName: 'Outstanding', field: 'outstandingAmount', width: 110,
        cellRenderer: (params: any) => `₹${params.value?.toLocaleString('en-IN') || '—'}`},
      {headerName: 'Status', field: 'settlementStatus', width: 100,
        cellRenderer: (params: any) => {
          const s = params.value;
          const cls = (s === 'SETTLED' || s === 'PAID') ? 'badge bg-success' :
                      s === 'WAIVED' ? 'badge bg-secondary' : 'badge bg-warning';
          return `<span class="${cls}">${s || '—'}</span>`;
        }},
      {headerName: 'Source', field: 'source', width: 100},
      {headerName: 'Reported At', field: 'createdAt', width: 160}
    ];
  }

  ngOnInit() {
    this.populateGrid();
    this.loadActiveAgreements();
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
    this.customerService.getMyDamages().subscribe({
      next: (resp: CoreResponse<Damage[]>) => {
        this.gridData = resp.entities || [];
        this.clientGrid.setData(this.gridData);
        this.applyClientView();
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });
  }

  override ngOnDestroy() { super.ngOnDestroy(); }

  loadActiveAgreements() {
    this.customerService.getMyAgreements().subscribe({
      next: (resp: CoreResponse<Agreement[]>) => {
        this.activeAgreements = ((resp.entities || []) as any[]).filter(
          a => a.agreementStatus === 'ACTIVE' && a.allottedVehicleId != null);
      }
    });
  }

  openReportDamageModal() {
    this.reportDamageForm = {
      agreementId: '',
      category: '',
      description: '',
      photos: [],
      recoveryAmount: 0
    };
    this.reportError = '';
    this.modalService.open(this.reportDamageModal, { size: 'lg', centered: true });
  }

  reportDamage() {
    if (!this.reportDamageForm.agreementId || !this.reportDamageForm.category || !this.reportDamageForm.description) {
      this.reportError = 'Please fill all required fields';
      return;
    }

    this.isReporting = true;
    this.reportError = '';

    this.customerService.reportDamage(this.reportDamageForm.agreementId, {
      category: this.reportDamageForm.category,
      description: this.reportDamageForm.description,
      recoveryAmount: Number(this.reportDamageForm.recoveryAmount) || 0,
      photos: this.reportDamageForm.photos.length ? JSON.stringify(this.reportDamageForm.photos) : null
    }).subscribe({
      next: () => {
        this.modalService.dismissAll();
        this.populateGrid();
        this.isReporting = false;
      },
      error: (err) => {
        this.reportError = err?.error?.message || err?.error?.title || 'Failed to report damage';
        this.isReporting = false;
      }
    });
  }

  onFileSelect(event: any) {
    const files = event.target.files;
    if (files && files.length > 0) {
      for (let i = 0; i < Math.min(files.length, 4); i++) {
        const reader = new FileReader();
        reader.onload = (e: any) => {
          this.reportDamageForm.photos.push(e.target.result);
        };
        reader.readAsDataURL(files[i]);
      }
    }
  }
}
