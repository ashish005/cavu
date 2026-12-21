import {CoreQueryOptions, CoreResource} from "@app-global";

export class RentalAgreementQueryOptions extends CoreQueryOptions {
    status: string;
    riderId: string;
    vehicleId: string;

    constructor(data: any = {}) {
        super(data);
        this.status = data.status;
        this.riderId = data.riderId;
        this.vehicleId = data.vehicleId;
    }

    override toQueryString() {
        const obj: any = {};
        if (this.status) obj.status = this.status;
        if (this.riderId) obj.riderId = this.riderId;
        if (this.vehicleId) obj.vehicleId = this.vehicleId;
        return super.getParamByObject(obj);
    }
}

export class RentalAgreement extends CoreResource {
    id: number;
    orgUnitId: number;
    riderId: string;
    riderName: string;
    vehicleId: number;
    vehicleCode: string;
    registrationNumber: string;
    modelId: number;
    modelName: string;
    category: string;
    startDate: string;
    endDate: string;
    expiryDate: string;
    status: string;
    dailyRent: number;
    securityDeposit: number;
    odometerStart: number;
    odometerEnd: number;
    conditionStart: string;
    conditionEnd: string;
    totalPayable: number;
    paidAmount: number;
    createdAt: string;
    updatedAt: string;

    constructor(model: any = {}) {
        super();
        const {
            id, orgUnitId, riderId, riderName, vehicleId, vehicleCode,
            registrationNumber, modelId, modelName, category, startDate,
            endDate, expiryDate, status, dailyRent, securityDeposit,
            odometerStart, odometerEnd, conditionStart, conditionEnd,
            totalPayable, paidAmount, createdAt, updatedAt
        } = model;

        this.id = id;
        this.orgUnitId = orgUnitId;
        this.riderId = riderId;
        this.riderName = riderName;
        this.vehicleId = vehicleId;
        this.vehicleCode = vehicleCode;
        this.registrationNumber = registrationNumber;
        this.modelId = modelId;
        this.modelName = modelName;
        this.category = category;
        this.startDate = startDate;
        this.endDate = endDate;
        this.expiryDate = expiryDate;
        this.status = status;
        this.dailyRent = dailyRent;
        this.securityDeposit = securityDeposit;
        this.odometerStart = odometerStart;
        this.odometerEnd = odometerEnd;
        this.conditionStart = conditionStart;
        this.conditionEnd = conditionEnd;
        this.totalPayable = totalPayable;
        this.paidAmount = paidAmount;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }
}

export class RentalAgreementSerializer {
    fromJson(json: any): RentalAgreement { return new RentalAgreement(json); }
    toJson(model: any): any { return model; }
}