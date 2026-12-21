import {Component, OnInit, TemplateRef, ViewChild} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ViewExtender} from "@app-global";
import {Booking, BookingSerializer, BookingQueryOptions} from "./bookings.serializer";
import {RiderService} from "../../services/rider.service";
import {NgbModal} from "@ng-bootstrap/ng-bootstrap";

@Component({
  templateUrl: './bookings.view.html',
  providers: [RiderService],
  standalone: false
})
export class BookingsView extends ViewExtender<Booking> implements OnInit {
  @ViewChild('bookRideModal') bookRideModal: TemplateRef<any>;
  bookRideForm: any = {
    modelId: '',
    durationDays: 3,
    termsAccepted: false,
    paymentMode: 'UPI'
  };
  availableModels: any[] = [];
  isBooking = false;
  bookError: string = '';

  constructor(
    public override activatedRoute: ActivatedRoute,
    public override service: RiderService,
    private riderService: RiderService,
    private modalService: NgbModal
  ) {
    super(activatedRoute, service);
    this.gridOptions.header = { title: '', desc: '', add: false, refresh: true, edit: false, delete: false };
    this.gridOptions.columnDefs = [
      {headerName: 'Booking ID', field: 'id', width: 120},
      {headerName: 'Model', field: 'modelName'},
      {headerName: 'Category', field: 'category'},
      {headerName: 'Duration (Days)', field: 'durationDays', width: 100},
      {headerName: 'Status', field: 'status', width: 120,
        cellRenderer: (params: any) => {
          const status = params.value;
          const badgeClass = status === 'CONFIRMED' ? 'badge bg-warning' : 
                            status === 'ALLOTTED' ? 'badge bg-info' : 'badge bg-danger';
          return `<span class="${badgeClass}">${status}</span>`;
        }
      },
      {headerName: 'Total Payable', field: 'totalPayable', width: 120,
        cellRenderer: (params: any) => `₹${params.value?.toLocaleString('en-IN') || '—'}`
      },
      {headerName: 'Created At', field: 'createdAt', width: 150}
    ];
  }

  ngOnInit() {
    super.populateGrid();
    this.loadAvailableModels();
  }

  override ngOnDestroy() { super.ngOnDestroy(); }

  loadAvailableModels() {
    this.riderService.getRiderDashboard().subscribe({
      next: (data: any) => {
        this.availableModels = data?.models || [];
      }
    });
  }

  openBookRideModal() {
    this.bookRideForm = {
      modelId: this.availableModels[0]?.id || '',
      durationDays: 3,
      termsAccepted: false,
      paymentMode: 'UPI'
    };
    this.bookError = '';
    this.modalService.open(this.bookRideModal, { size: 'lg', centered: true });
  }

  bookRide() {
    if (!this.bookRideForm.modelId || !this.bookRideForm.termsAccepted) {
      this.bookError = 'Please select a model and accept terms';
      return;
    }

    this.isBooking = true;
    this.bookError = '';

    const payload = {
      modelId: this.bookRideForm.modelId,
      durationDays: this.bookRideForm.durationDays,
      termsAccepted: this.bookRideForm.termsAccepted,
      paymentMode: this.bookRideForm.paymentMode,
      idempotencyKey: `bk-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    };

    this.riderService.createBooking(payload).subscribe({
      next: () => {
        this.modalService.dismissAll();
        this.refreshGrid();
        this.isBooking = false;
      },
      error: (err) => {
        this.bookError = err?.error?.message || 'Booking failed';
        this.isBooking = false;
      }
    });
  }
}