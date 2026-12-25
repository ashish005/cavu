import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ViewExtender, ClientGrid, SharedService, ASIDE_CLASS, ASIDE_SIZE} from "@app-global";
import {Booking} from "./bookings.serializer";
import {RiderService} from "../../services/rider.service";
import {BookRideCeComponent} from "./components/book-ride-ce.component";

@Component({
  selector: 'app-rider-bookings',
  templateUrl: './bookings.view.html',
  providers: [RiderService],
  styles: [`:host{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;height:100%;}`],
  standalone: false
})
export class BookingsView extends ViewExtender<Booking> implements OnInit {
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

  openBookRideModal() {
    const popup = { header: { text: 'Book a New Ride', desc: '' }, aside: ASIDE_CLASS.RIGHT, size: ASIDE_SIZE.W_50 };
    this.sharedService.showCustomPopup(BookRideCeComponent, popup, {}).then(
      () => { this.sharedService.destroy(); this.populateGrid(); },
      () => { this.sharedService.destroy(); });
  }
}
