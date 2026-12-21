import {CoreQueryOptions, CoreResource} from "@app-global";

export class DamageQueryOptions extends CoreQueryOptions {
    constructor(data: any = {}) {
        super(data);
    }

    override toQueryString() {
        return super.getParamByObject({});
    }
}

export class Damage extends CoreResource {
    override id: string;
    rentalId: string;
    riderId: string;
    riderName: string;
    vehicleId: string;
    registrationNumber: string;
    source: string;
    category: string;
    description: string;
    photos: string[];
    damageAmount: number;
    recoveryAmount: number;
    paidAmount: number;
    outstandingAmount: number;
    settlementStatus: string;
    authorizedBy: string;
    adminNotes: string;
    createdAt: string;
    updatedAt: string;

    constructor(model: any = {}) {
        super();
        const {
            id, rentalId, riderId, riderName, vehicleId, registrationNumber,
            source, category, description, photos, damageAmount, recoveryAmount,
            paidAmount, outstandingAmount, settlementStatus, authorizedBy,
            adminNotes, createdAt, updatedAt
        } = model;

        this.id = id;
        this.rentalId = rentalId;
        this.riderId = riderId;
        this.riderName = riderName;
        this.vehicleId = vehicleId;
        this.registrationNumber = registrationNumber;
        this.source = source;
        this.category = category;
        this.description = description;
        this.photos = photos || [];
        this.damageAmount = damageAmount;
        this.recoveryAmount = recoveryAmount;
        this.paidAmount = paidAmount;
        this.outstandingAmount = outstandingAmount;
        this.settlementStatus = settlementStatus;
        this.authorizedBy = authorizedBy;
        this.adminNotes = adminNotes;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }
}

export class DamageSerializer {
    fromJson(json: any): Damage { return new Damage(json); }
    toJson(model: any): any { return model; }
}