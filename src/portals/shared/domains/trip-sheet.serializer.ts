import {CoreQueryOptions, CoreResource} from "@app-global";

export class TripSheetQueryOptions extends CoreQueryOptions {
    driverId: number;
    vehicleId: number;
    status: string;
    dateFrom: string;
    dateTo: string;

    constructor(data: any = {}) {
        super(data);
        this.driverId = data.driverId;
        this.vehicleId = data.vehicleId;
        this.status = data.status;
        this.dateFrom = data.dateFrom;
        this.dateTo = data.dateTo;
    }

    override toQueryString() {
        const obj: any = {};
        if (this.driverId) obj.driverId = this.driverId;
        if (this.vehicleId) obj.vehicleId = this.vehicleId;
        if (this.status) obj.status = this.status;
        if (this.dateFrom) obj.dateFrom = this.dateFrom;
        if (this.dateTo) obj.dateTo = this.dateTo;
        return super.getParamByObject(obj);
    }
}

export class TripSheet extends CoreResource {
    id: number;
    driverId: number;
    driverName: string;
    vehicleId: number;
    vehicleCode: string;
    registrationNumber: string;
    bookingId: number;
    startTime: string;
    endTime: string;
    startOdometer: number;
    endOdometer: number;
    distanceKm: number;
    status: string;
    lines: any[];
    createdAt: string;
    updatedAt: string;

    constructor(model: any = {}) {
        super();
        const {
            id, driverId, driverName, vehicleId, vehicleCode, registrationNumber,
            bookingId, startTime, endTime, startOdometer, endOdometer,
            distanceKm, status, lines, createdAt, updatedAt
        } = model;

        this.id = id;
        this.driverId = driverId;
        this.driverName = driverName;
        this.vehicleId = vehicleId;
        this.vehicleCode = vehicleCode;
        this.registrationNumber = registrationNumber;
        this.bookingId = bookingId;
        this.startTime = startTime;
        this.endTime = endTime;
        this.startOdometer = startOdometer;
        this.endOdometer = endOdometer;
        this.distanceKm = distanceKm;
        this.status = status;
        this.lines = lines || [];
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }
}

export class TripSheetSerializer {
    fromJson(json: any): TripSheet { return new TripSheet(json); }
    toJson(model: any): any { return model; }
}