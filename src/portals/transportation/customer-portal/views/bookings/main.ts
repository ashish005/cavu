import {Component, OnInit, TemplateRef, ViewChild} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ViewExtender, ClientGrid} from "@app-global";
import {CoreResponse} from "@app-global";
import {Booking} from "../../domains/customer.serializer";
import {CustomerService} from "../../services/customer.service";
import {NgbModal} from "@ng-bootstrap/ng-bootstrap";

@Component({
  selector: 'app-customer-bookings',
  templateUrl: './main.html', styles: [`:host{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;height:100%;}`],
  standalone: false,
  providers: [CustomerService]
})
export class BookingsView extends ViewExtender<Booking> implements OnInit {
  @ViewChild('bookRideModal') bookRideModal: TemplateRef<any>;
  loading = false;
  error: string | null = null;
  bookingTypes: any[] = [];
  bookRideForm: any = {};
  isBooking = false;
  bookError: string = '';

  clientGrid = new ClientGrid();

  constructor(public override activatedRoute: ActivatedRoute,
              public override service: CustomerService,
              private modalService: NgbModal) {
    super(activatedRoute, service);
    this.gridOptions.header = { title: '', desc: '', add: false, refresh: true, edit: false, delete: false };
    this.gridOptions.columnDefs = [
      {headerName: 'Booking ID', field: 'id', width: 100},
      {headerName: 'Type', field: 'bookingTypeName', width: 120},
      {headerName: 'From', field: 'locationFrom'},
      {headerName: 'To', field: 'locationTo'},
      {headerName: 'Travel From', field: 'travelDateFrom'},
      {headerName: 'Travel To', field: 'travelDateTo'},
      {headerName: 'Distance (km)', field: 'travelDistance', width: 100},
      {headerName: 'Round Trip', field: 'includeRoundTrip', width: 90,
        cellRenderer: (params: any) => params.value ? 'Yes' : 'No'
      },
      {headerName: 'Status', field: 'tripSheetId', width: 110,
        cellRenderer: (params: any) => {
          const assigned = params.value != null;
          const cls = assigned ? 'badge bg-info' : 'badge bg-warning';
          return `<span class="${cls}">${assigned ? 'ASSIGNED' : 'PENDING'}</span>`;
        }
      },
      {headerName: 'Booked At', field: 'bookingDate', width: 150}
    ];
  }

  ngOnInit() {
    this.populateGrid();
    this.loadBookingTypes();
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
    this.service.getMyBookings().subscribe({
      next: (resp: CoreResponse<Booking[]>) => {
        this.loading = false;
        this.isLoading = false;
        this.gridData = (resp.entities || []).map((b: any) => new Booking({
          ...b,
          bookingTypeName: b.bookingType?.name ?? b.bookingTypeName
        }));
        this.clientGrid.setData(this.gridData);
        this.applyClientView();
        this.error = null;
      },
      error: (err: any) => {
        this.loading = false;
        this.isLoading = false;
        this.error = err?.error?.error_description || err?.message || 'Failed to load bookings';
      }
    });
  }

  loadBookingTypes() {
    this.service.getBookingTypes().subscribe({
      next: (resp: any) => {
        this.bookingTypes = resp?.entities || resp?.data || (Array.isArray(resp) ? resp : []);
      },
      error: () => { this.bookingTypes = []; }
    });
  }

  createBooking() {
    this.bookRideForm = {
      bookingTypeId: this.bookingTypes[0]?.id || '',
      travelDateFrom: '',
      travelDateTo: '',
      locationFrom: '',
      locationTo: '',
      travelDistance: null,
      includeRoundTrip: false
    };
    this.bookError = '';
    this.modalService.open(this.bookRideModal, { size: 'lg', centered: true });
  }

  submitBooking() {
    const f = this.bookRideForm;
    if (!f.bookingTypeId || !f.travelDateFrom || !f.travelDateTo ||
        !f.locationFrom || !f.locationTo || !f.travelDistance) {
      this.bookError = 'Please fill all required fields';
      return;
    }

    this.isBooking = true;
    this.bookError = '';

    this.service.createBooking({
      bookingTypeId: Number(f.bookingTypeId),
      travelDateFrom: new Date(f.travelDateFrom).toISOString(),
      travelDateTo: new Date(f.travelDateTo).toISOString(),
      locationFrom: f.locationFrom,
      locationTo: f.locationTo,
      travelDistance: Number(f.travelDistance),
      includeRoundTrip: !!f.includeRoundTrip
    }).subscribe({
      next: () => {
        this.modalService.dismissAll();
        this.populateGrid();
        this.isBooking = false;
      },
      error: (err) => {
        this.bookError = err?.error?.message || err?.error?.title || 'Booking failed';
        this.isBooking = false;
      }
    });
  }

  actionCb(row: any) {}
}
