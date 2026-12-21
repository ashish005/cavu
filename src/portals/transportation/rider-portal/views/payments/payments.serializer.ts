import {CoreQueryOptions, CoreResource} from "@app-global";

export class PaymentQueryOptions extends CoreQueryOptions {
    constructor(data: any = {}) {
        super(data);
    }

    override toQueryString() {
        return super.getParamByObject({});
    }
}

export class Payment extends CoreResource {
    override id: string;
    idempotencyKey: string;
    riderId: string;
    riderName: string;
    vehicleNumber: string;
    type: string;
    paymentMode: string;
    amount: number;
    status: string;
    referenceId: string;
    notes: string;
    verifiedServerSide: boolean;
    createdAt: string;

    constructor(model: any = {}) {
        super();
        const {
            id, idempotencyKey, riderId, riderName, vehicleNumber, type,
            paymentMode, amount, status, referenceId, notes, verifiedServerSide, createdAt
        } = model;

        this.id = id;
        this.idempotencyKey = idempotencyKey;
        this.riderId = riderId;
        this.riderName = riderName;
        this.vehicleNumber = vehicleNumber;
        this.type = type;
        this.paymentMode = paymentMode;
        this.amount = amount;
        this.status = status;
        this.referenceId = referenceId;
        this.notes = notes;
        this.verifiedServerSide = verifiedServerSide;
        this.createdAt = createdAt;
    }
}

export class PaymentSerializer {
    fromJson(json: any): Payment { return new Payment(json); }
    toJson(model: any): any { return model; }
}