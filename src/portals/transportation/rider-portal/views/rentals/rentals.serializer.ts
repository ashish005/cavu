import {CoreQueryOptions, CoreResource} from "@app-global";

export class RentalQueryOptions extends CoreQueryOptions {
    constructor(data: any = {}) {
        super(data);
    }

    override toQueryString() {
        return super.getParamByObject({});
    }
}

export class Rental extends CoreResource {
    override id: string;
    bookingId: string;
    riderId: string;
    riderName: string;
    riderMobile: string;
    vehicleId: string;
    vehicleCode: string;
    registrationNumber: string;
    modelId: string;
    modelName: string;
    category: string;
    planDays: number;
    startAt: string;
    expiryAt: string;
    endAt: string;
    status: string;
    allotmentPhotos: string[];
    allotmentCondition: string;
    returnPhotos: string[];
    returnOdometerKm: number;
    returnCondition: string;
    batteryAccessoriesCondition: string;
    exchangeHistory: any[];
    remindersSent: any;
    iotEvents: any[];

    constructor(model: any = {}) {
        super();
        const {
            id, bookingId, riderId, riderName, riderMobile, vehicleId, vehicleCode,
            registrationNumber, modelId, modelName, category, planDays, startAt,
            expiryAt, endAt, status, allotmentPhotos, allotmentCondition,
            returnPhotos, returnOdometerKm, returnCondition,
            batteryAccessoriesCondition, exchangeHistory, remindersSent, iotEvents
        } = model;

        this.id = id;
        this.bookingId = bookingId;
        this.riderId = riderId;
        this.riderName = riderName;
        this.riderMobile = riderMobile;
        this.vehicleId = vehicleId;
        this.vehicleCode = vehicleCode;
        this.registrationNumber = registrationNumber;
        this.modelId = modelId;
        this.modelName = modelName;
        this.category = category;
        this.planDays = planDays;
        this.startAt = startAt;
        this.expiryAt = expiryAt;
        this.endAt = endAt;
        this.status = status;
        this.allotmentPhotos = allotmentPhotos || [];
        this.allotmentCondition = allotmentCondition;
        this.returnPhotos = returnPhotos || [];
        this.returnOdometerKm = returnOdometerKm;
        this.returnCondition = returnCondition;
        this.batteryAccessoriesCondition = batteryAccessoriesCondition;
        this.exchangeHistory = exchangeHistory || [];
        this.remindersSent = remindersSent || {};
        this.iotEvents = iotEvents || [];
    }
}

export class RentalSerializer {
    fromJson(json: any): Rental { return new Rental(json); }
    toJson(model: any): any { return model; }
}