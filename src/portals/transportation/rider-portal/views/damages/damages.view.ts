import {Component, OnInit, TemplateRef, ViewChild} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ViewExtender, ClientGrid} from "@app-global";
import {Damage} from "./damages.serializer";
import {RiderService} from "../../services/rider.service";
import {NgbModal} from "@ng-bootstrap/ng-bootstrap";

@Component({
  selector: 'app-rider-damages',
  templateUrl: './damages.view.html',
  providers: [RiderService],
  styles: [`:host{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;height:100%;}`],
  standalone: false
})
export class DamagesView extends ViewExtender<Damage> implements OnInit {
  @ViewChild('reportDamageModal') reportDamageModal: TemplateRef<any>;
  reportDamageForm: any = {
    rentalId: '',
    category: '',
    description: '',
    photos: [],
    damageAmount: 0,
    recoveryAmount: 0
  };
  activeRentals: any[] = [];
  damageCategories = ['Body Panel', 'Headlight/Indicator', 'Side Mirror/Brake Lever', 'Charger/Battery', 'Tyre/Wheel', 'Seat/Chassis', 'Other'];
  isReporting = false;
  reportError: string = '';

  clientGrid = new ClientGrid();
  error: string | null = null;

  constructor(
    public override activatedRoute: ActivatedRoute,
    public override service: RiderService,
    private riderService: RiderService,
    private modalService: NgbModal
  ) {
    super(activatedRoute, service);
    this.gridOptions.header = { title: '', desc: '', add: false, refresh: true, edit: false, delete: false };
    this.gridOptions.columnDefs = [
      {headerName: 'Damage ID', field: 'id', width: 100},
      {headerName: 'Vehicle', field: 'registrationNumber', width: 120},
      {headerName: 'Category', field: 'category', width: 150},
      {headerName: 'Description', field: 'description', width: 200},
      {headerName: 'Damage Amt', field: 'damageAmount', width: 100,
        cellRenderer: (params: any) => `₹${params.value?.toLocaleString('en-IN') || '—'}`
      },
      {headerName: 'Recovery Amt', field: 'recoveryAmount', width: 100,
        cellRenderer: (params: any) => `₹${params.value?.toLocaleString('en-IN') || '—'}`
      },
      {headerName: 'Paid Amt', field: 'paidAmount', width: 100,
        cellRenderer: (params: any) => `₹${params.value?.toLocaleString('en-IN') || '—'}`
      },
      {headerName: 'Outstanding', field: 'outstandingAmount', width: 100,
        cellRenderer: (params: any) => `₹${params.value?.toLocaleString('en-IN') || '—'}`
      },
      {headerName: 'Status', field: 'settlementStatus', width: 100,
        cellRenderer: (params: any) => {
          const status = params.value;
          const badgeClass = (status === 'SETTLED' || status === 'PAID') ? 'badge bg-success' : 
                            status === 'WAIVED' ? 'badge bg-secondary' : 'badge bg-warning';
          return `<span class="${badgeClass}">${status}</span>`;
        }
      },
      {headerName: 'Source', field: 'source', width: 100},
      {headerName: 'Created At', field: 'createdAt', width: 150}
    ];
  }

  ngOnInit() {
    this.populateGrid();
    this.loadActiveRentals();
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
    this.riderService.getMyDamages().subscribe({
      next: (data: any) => {
        const list = Array.isArray(data) ? data : [];
        this.gridData = list.map((d: any) => new Damage({
          id: d.id,
          rentalId: d.agreementId,
          riderId: d.renterId,
          vehicleId: d.vehicleId,
          registrationNumber: d.vehicle?.registrationNumber,
          source: d.source,
          category: d.category,
          description: d.description,
          photos: d.photos,
          damageAmount: d.damageAmount,
          recoveryAmount: d.recoveryAmount,
          paidAmount: d.paidAmount,
          outstandingAmount: d.outstandingAmount,
          settlementStatus: (d.settlementStatus || '').toString().toUpperCase(),
          authorizedBy: d.authorizedBy,
          adminNotes: d.adminNotes,
          createdAt: d.createdAt,
          updatedAt: d.updatedAt
        }));
        this.clientGrid.setData(this.gridData);
        this.applyClientView();
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });
  }

  override ngOnDestroy() { super.ngOnDestroy(); }

  loadActiveRentals() {
    this.riderService.getMyAgreements().subscribe({
      next: (data: any) => {
        this.activeRentals = data || [];
      }
    });
  }

  openReportDamageModal() {
    this.reportDamageForm = {
      rentalId: '',
      category: '',
      description: '',
      photos: [],
      damageAmount: 0,
      recoveryAmount: 0
    };
    this.reportError = '';
    this.modalService.open(this.reportDamageModal, { size: 'lg', centered: true });
  }

  reportDamage() {
    if (!this.reportDamageForm.rentalId || !this.reportDamageForm.category || !this.reportDamageForm.description) {
      this.reportError = 'Please fill all required fields';
      return;
    }

    this.isReporting = true;
    this.reportError = '';

    // Report damage via rental-agreements/{id}/damages endpoint
    this.riderService.reportDamage(this.reportDamageForm.rentalId, {
        category: this.reportDamageForm.category,
        description: this.reportDamageForm.description,
        photos: this.reportDamageForm.photos,
        damageAmount: this.reportDamageForm.damageAmount,
        recoveryAmount: this.reportDamageForm.recoveryAmount
    }).subscribe({
      next: () => {
        this.modalService.dismissAll();
        this.refreshGrid();
        this.isReporting = false;
      },
      error: (err) => {
        this.reportError = err?.error?.message || 'Failed to report damage';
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