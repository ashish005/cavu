import {CoreQueryOptions, CoreResource} from "@app-global";

export class CustomerQueryOptions extends CoreQueryOptions {
    constructor(data: any = {}) {
        super(data);
    }

    override toQueryString() {
        return super.getParamByObject({});
    }
}

export class Customer extends CoreResource {
    override id: string;
    orgUnitId: number;
    name: string;
    mobileNo: string;
    emailId: string;
    city: string;
    status: string;
    createdAt: string;

    constructor(model: any = {}) {
        super();
        const { id, orgUnitId, name, mobileNo, emailId, city, status, createdAt } = model;
        this.id = id;
        this.orgUnitId = orgUnitId;
        this.name = name;
        this.mobileNo = mobileNo;
        this.emailId = emailId;
        this.city = city;
        this.status = status;
        this.createdAt = createdAt;
    }
}

export class CustomerSerializer {
    fromJson(json: any): Customer { return new Customer(json); }
    toJson(model: any): any { return model; }
}
