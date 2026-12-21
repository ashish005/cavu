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
    riderName: string;
    riderMobile: string;
    kycStatus: string;
    dlVerified: boolean;
    modelId: string;
    modelName: string;
    category: string;
    durationDays: number;
    rentalAmount: number;
    securityDeposit: number;
    totalPayable: number;
    termsAccepted: boolean;
    paymentStatus: string;
    transactionId: string;
    status: string;
    allottedVehicleId: string;
    allottedVehicleCode: string;
    allottedRegNumber: string;
    createdAt: string;

    constructor(model: any = {}) {
        super();
        const {
            id, riderId, riderName, riderMobile, kycStatus, dlVerified,
            modelId, modelName, category, durationDays, rentalAmount,
            securityDeposit, totalPayable, termsAccepted, paymentStatus,
            transactionId, status, allottedVehicleId, allottedVehicleCode,
            allottedRegNumber, createdAt
        } = model;

        this.id = id;
        this.riderId = riderId;
        this.riderName = riderName;
        this.riderMobile = riderMobile;
        this.kycStatus = kycStatus;
        this.dlVerified = dlVerified;
        this.modelId = modelId;
        this.modelName = modelName;
        this.category = category;
        this.durationDays = durationDays;
        this.rentalAmount = rentalAmount;
        this.securityDeposit = securityDeposit;
        this.totalPayable = totalPayable;
        this.termsAccepted = termsAccepted;
        this.paymentStatus = paymentStatus;
        this.transactionId = transactionId;
        this.status = status;
        this.allottedVehicleId = allottedVehicleId;
        this.allottedVehicleCode = allottedVehicleCode;
        this.allottedRegNumber = allottedRegNumber;
        this.createdAt = createdAt;
    }
}

export class BookingSerializer {
    fromJson(json: any): Booking { return new Booking(json); }
    toJson(model: any): any { return model; }
}