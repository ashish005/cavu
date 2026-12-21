import {CoreQueryOptions, CoreResource} from "@app-global";

export class RiderQueryOptions extends CoreQueryOptions {
    constructor(data: any = {}) {
        super(data);
    }

    override toQueryString() {
        return super.getParamByObject({});
    }
}

export class Rider extends CoreResource {
    override id: string;
    orgUnitId: number;
    externalSubject: string;
    userId: string | null;
    name: string;
    mobileNo: string;
    emailId: string;
    city: string;
    locationLabel: string;
    locationConsent: boolean;
    contactsConsent: boolean;
    consentUpdatedAt: string;
    referralCode: string;
    registrationDate: string;
    identityVerification: any;
    activities: any[];
    agreements: any[];
    payments: any[];
    referralsMade: any[];
    referralsReceived: any[];
    damageRecords: any[];
    verificationDocuments: any[];

    constructor(model: any = {}) {
        super();
        const {
            id, orgUnitId, externalSubject, userId, name, mobileNo, emailId,
            city, locationLabel, locationConsent, contactsConsent, consentUpdatedAt,
            referralCode, registrationDate, identityVerification, activities,
            agreements, payments, referralsMade, referralsReceived, damageRecords,
            verificationDocuments
        } = model;

        this.id = id;
        this.orgUnitId = orgUnitId;
        this.externalSubject = externalSubject;
        this.userId = userId;
        this.name = name;
        this.mobileNo = mobileNo;
        this.emailId = emailId;
        this.city = city;
        this.locationLabel = locationLabel;
        this.locationConsent = locationConsent;
        this.contactsConsent = contactsConsent;
        this.consentUpdatedAt = consentUpdatedAt;
        this.referralCode = referralCode;
        this.registrationDate = registrationDate;
        this.identityVerification = identityVerification;
        this.activities = activities || [];
        this.agreements = agreements || [];
        this.payments = payments || [];
        this.referralsMade = referralsMade || [];
        this.referralsReceived = referralsReceived || [];
        this.damageRecords = damageRecords || [];
        this.verificationDocuments = verificationDocuments || [];
    }
}

export class RiderSerializer {
    fromJson(json: any): Rider { return new Rider(json); }
    toJson(model: any): any { return model; }
}