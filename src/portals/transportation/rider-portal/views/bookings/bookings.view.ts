import {Component, OnInit, TemplateRef, ViewChild} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ViewExtender, ClientGrid} from "@app-global";
import {Booking} from "./bookings.serializer";
import {RiderService} from "../../services/rider.service";
import {NgbModal} from "@ng-bootstrap/ng-bootstrap";

@Component({
  selector: 'app-rider-bookings',
  templateUrl: './bookings.view.html',
  providers: [RiderService],
  styles: [`:host{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;height:100%;}`],
  standalone: false
})
export class BookingsView extends ViewExtender<Booking> implements OnInit {
  @ViewChild('bookRideModal') bookRideModal: TemplateRef<any>;
  bookRideForm: any = {
    bookingTypeId: '',
    travelDateFrom: '',
    travelDateTo: '',
    locationFrom: '',
    locationTo: '',
    travelDistance: null,
    includeRoundTrip: false
  };
  bookingTypes: any[] = [];
  isBooking = false;
  bookError: string = '';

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
      {headerName: 'Booking ID', field: 'id', width: 100},
      {headerName: 'Type', field: 'bookingTypeName', width: 120},
      {headerName: 'From', field: 'locationFrom', width: 150},
      {headerName: 'To', field: 'locationTo', width: 150},
      {headerName: 'Travel From', field: 'travelDateFrom', width: 150},
      {headerName: 'Travel To', field: 'travelDateTo', width: 150},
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

  override ngOnDestroy() { super.ngOnDestroy(); }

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
    this.riderService.getMyBookings().subscribe({
      next: (data: any) => {
        const list = Array.isArray(data) ? data : [];
        this.gridData = list.map((b: any) => new Booking({
          id: b.id,
          riderId: b.riderId,
          bookingTypeId: b.bookingTypeId,
          bookingTypeName: b.bookingType?.name,
          bookingDate: b.bookingDate,
          travelDateFrom: b.travelDateFrom,
          travelDateTo: b.travelDateTo,
          locationFrom: b.locationFrom,
          locationTo: b.locationTo,
          travelDistance: b.travelDistance,
          includeRoundTrip: b.includeRoundTrip,
          tripSheetId: b.tripSheetId,
          createdAt: b.createdAt
        }));
        this.clientGrid.setData(this.gridData);
        this.applyClientView();
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });
  }

  loadBookingTypes() {
    this.riderService.getBookingTypes().subscribe({
      next: (resp: any) => {
        const list = resp?.entities || resp?.data || (Array.isArray(resp) ? resp : []);
        this.bookingTypes = list;
      },
      error: () => { this.bookingTypes = []; }
    });
  }

  openBookRideModal() {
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

  bookRide() {
    const f = this.bookRideForm;
    if (!f.bookingTypeId || !f.travelDateFrom || !f.travelDateTo ||
        !f.locationFrom || !f.locationTo || !f.travelDistance) {
      this.bookError = 'Please fill all required fields';
      return;
    }

    this.isBooking = true;
    this.bookError = '';

    this.riderService.createBooking({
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
        this.refreshGrid();
        this.isBooking = false;
      },
      error: (err) => {
        this.bookError = err?.error?.message || err?.error?.title || 'Booking failed';
        this.isBooking = false;
      }
    });
  }
}
