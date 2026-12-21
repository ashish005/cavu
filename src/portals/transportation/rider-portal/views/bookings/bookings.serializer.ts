import {CoreQueryOptions, CoreResource} from "@app-global";

export class BookingQueryOptions extends CoreQueryOptions {
    constructor(data: any = {}) {
        super(data);
    }

    override toQueryString() {
        return super.getParamByObject({});
    }
}

export class Booking extends CoreResource {
    override id: string;
    riderId: string;
    bookingTypeId: number;
    bookingTypeName: string;
    bookingDate: string;
    travelDateFrom: string;
    travelDateTo: string;
    locationFrom: string;
    locationTo: string;
    travelDistance: number;
    includeRoundTrip: boolean;
    tripSheetId: number | null;
    createdAt: string;

    constructor(model: any = {}) {
        super();
        const {
            id, riderId, bookingTypeId, bookingTypeName, bookingDate,
            travelDateFrom, travelDateTo, locationFrom, locationTo,
            travelDistance, includeRoundTrip, tripSheetId, createdAt
        } = model;

        this.id = id;
        this.riderId = riderId;
        this.bookingTypeId = bookingTypeId;
        this.bookingTypeName = bookingTypeName;
        this.bookingDate = bookingDate;
        this.travelDateFrom = travelDateFrom;
        this.travelDateTo = travelDateTo;
        this.locationFrom = locationFrom;
        this.locationTo = locationTo;
        this.travelDistance = travelDistance;
        this.includeRoundTrip = includeRoundTrip;
        this.tripSheetId = tripSheetId;
        this.createdAt = createdAt;
    }
}

export class BookingSerializer {
    fromJson(json: any): Booking { return new Booking(json); }
    toJson(model: any): any { return model; }
}
