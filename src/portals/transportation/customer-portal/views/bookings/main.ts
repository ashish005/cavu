import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ViewExtender, ClientGrid, SharedService, ASIDE_CLASS, ASIDE_SIZE} from "@app-global";
import {CoreResponse} from "@app-global";
import {Booking} from "../../domains/customer.serializer";
import {CustomerService} from "../../services/customer.service";
import {BookRideCeComponent} from "./components/book-ride-ce.component";

@Component({
  selector: 'app-customer-bookings',
  templateUrl: './main.html', styles: [`:host{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;height:100%;}`],
  standalone: false,
  providers: [CustomerService]
})
export class BookingsView extends ViewExtender<Booking> implements OnInit {
  loading = false;
  error: string | null = null;

  clientGrid = new ClientGrid();

  constructor(public override activatedRoute: ActivatedRoute,
              public override service: CustomerService,
              public sharedService: SharedService) {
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

  createBooking() {
    const popup = { header: { text: 'Book a Ride', desc: '' }, aside: ASIDE_CLASS.RIGHT, size: ASIDE_SIZE.W_50 };
    this.sharedService.showCustomPopup(BookRideCeComponent, popup, {}).then(
      () => { this.sharedService.destroy(); this.populateGrid(); },
      () => { this.sharedService.destroy(); });
  }

  actionCb(row: any) {}
}
