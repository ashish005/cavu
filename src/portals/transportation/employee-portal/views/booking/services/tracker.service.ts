import {Injectable, Injector} from '@angular/core';
import  { TmsResourceService } from "@app-global"
import {Tracker, TrackerSerializer} from "../domains/tracker.serializer";
import {BookingReceipt, BookingReceiptSerializer} from "../domains/booking-receipt.serializer";

@Injectable()
export class TrackerService extends TmsResourceService<Tracker>{
    constructor(public override injector: Injector) { super(injector, 'tracker', new TrackerSerializer()); }
}

@Injectable()
export class BookingReceiptService extends TmsResourceService<BookingReceipt>{
    constructor(public override injector: Injector) { super(injector, 'bookingReceipt', new BookingReceiptSerializer()); }
}
