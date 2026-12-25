import {Component, EventEmitter, OnInit, Output, TemplateRef, ViewChild} from "@angular/core";
import {RiderService} from "../../../services/rider.service";

@Component({
    selector: 'app-book-ride-ce',
    templateUrl: './templates/book-ride-ce.html',
    providers: [RiderService],
    standalone: false
})
export class BookRideCeComponent implements OnInit {
    @Output() onOk: EventEmitter<any> = new EventEmitter<any>();
    @Output() onCancel: EventEmitter<any> = new EventEmitter<any>();
    @ViewChild('footerTemplate', { static: true }) footerTemplate!: TemplateRef<any>;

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

    constructor(private riderService: RiderService) {}

    ngOnInit() {
        this.riderService.getBookingTypes().subscribe({
            next: (resp: any) => {
                const list = resp?.entities || resp?.data || (Array.isArray(resp) ? resp : []);
                this.bookingTypes = list;
                this.bookRideForm.bookingTypeId = this.bookingTypes[0]?.id || '';
            },
            error: () => { this.bookingTypes = []; }
        });
    }

    close() { this.onCancel.emit(null); }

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
                this.isBooking = false;
                this.onOk.emit({ refresh: true });
            },
            error: (err) => {
                this.bookError = err?.error?.message || err?.error?.title || 'Booking failed';
                this.isBooking = false;
            }
        });
    }
}
