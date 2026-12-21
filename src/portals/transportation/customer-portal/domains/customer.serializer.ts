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
    activities: any[];

    constructor(model: any = {}) {
        super();
        const {
            id, orgUnitId, externalSubject, userId, name, mobileNo, emailId,
            city, locationLabel, locationConsent, contactsConsent, consentUpdatedAt,
            referralCode, registrationDate, activities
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
        this.activities = activities || [];
    }
}

export class CustomerSerializer {
    fromJson(json: any): Customer { return new Customer(json); }
    toJson(model: any): any { return model; }
}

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
    orgUnitId: number;
    customerId: string;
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
    riderId: string;

    constructor(model: any = {}) {
        super();
        const {
            id, orgUnitId, customerId, bookingTypeId, bookingTypeName,
            bookingDate, travelDateFrom, travelDateTo, locationFrom, locationTo,
            travelDistance, includeRoundTrip, tripSheetId, riderId
        } = model;

        this.id = id;
        this.orgUnitId = orgUnitId;
        this.customerId = customerId;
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
        this.riderId = riderId;
    }
}

export class BookingSerializer {
    fromJson(json: any): Booking { return new Booking(json); }
    toJson(model: any): any { return model; }
}

export class DocumentQueryOptions extends CoreQueryOptions {
    constructor(data: any = {}) {
        super(data);
    }

    override toQueryString() {
        return super.getParamByObject({});
    }
}

export class Document extends CoreResource {
    override id: string;
    orgUnitId: number;
    customerId: string;
    documentTypeId: number;
    documentTypeName: string;
    documentNumber: string;
    documentNumberMasked: string;
    frontPhoto: string;
    backPhoto: string;
    otpVerified: boolean;
    otpVerifiedAt: string;
    status: string;
    verifiedBy: string;
    verifiedAt: string;
    rejectionReason: string;
    expiresAt: string;
    fieldValues: string;
    metadata: string;

    constructor(model: any = {}) {
        super();
        const {
            id, orgUnitId, customerId, documentTypeId, documentTypeName,
            documentNumber, documentNumberMasked, frontPhoto, backPhoto,
            otpVerified, otpVerifiedAt, status, verifiedBy, verifiedAt,
            rejectionReason, expiresAt, fieldValues, metadata
        } = model;

        this.id = id;
        this.orgUnitId = orgUnitId;
        this.customerId = customerId;
        this.documentTypeId = documentTypeId;
        this.documentTypeName = documentTypeName;
        this.documentNumber = documentNumber;
        this.documentNumberMasked = documentNumberMasked;
        this.frontPhoto = frontPhoto;
        this.backPhoto = backPhoto;
        this.otpVerified = otpVerified;
        this.otpVerifiedAt = otpVerifiedAt;
        this.status = status;
        this.verifiedBy = verifiedBy;
        this.verifiedAt = verifiedAt;
        this.rejectionReason = rejectionReason;
        this.expiresAt = expiresAt;
        this.fieldValues = fieldValues;
        this.metadata = metadata;
    }
}

export class DocumentSerializer {
    fromJson(json: any): Document { return new Document(json); }
    toJson(model: any): any { return model; }
}

export class NotificationQueryOptions extends CoreQueryOptions {
    constructor(data: any = {}) {
        super(data);
    }

    override toQueryString() {
        return super.getParamByObject({});
    }
}

export class Notification extends CoreResource {
    override id: string;
    orgUnitId: number;
    recipientKind: number;
    recipientRef: string;
    title: string;
    message: string;
    type: string;
    isRead: boolean;
    readAt: string;
    createdAt: string;

    constructor(model: any = {}) {
        super();
        const {
            id, orgUnitId, recipientKind, recipientRef, title, message, type,
            isRead, readAt, createdAt
        } = model;

        this.id = id;
        this.orgUnitId = orgUnitId;
        this.recipientKind = recipientKind;
        this.recipientRef = recipientRef;
        this.title = title;
        this.message = message;
        this.type = type;
        this.isRead = isRead;
        this.readAt = readAt;
        this.createdAt = createdAt;
    }
}

export class NotificationSerializer {
    fromJson(json: any): Notification { return new Notification(json); }
    toJson(model: any): any { return model; }
}

export class VehicleModelQueryOptions extends CoreQueryOptions {
    constructor(data: any = {}) {
        super(data);
    }

    override toQueryString() {
        return super.getParamByObject({});
    }
}

export class VehicleModel extends CoreResource {
    override id: string;
    orgUnitId: number;
    manufacturerId: number;
    manufacturerName: string;
    vehicleTypeId: number;
    vehicleTypeName: string;
    name: string;
    code: string;
    seatingCapacity: number;
    luggageCapacity: number;
    transmission: string;
    fuelType: string;
    ac: boolean;
    imageUrl: string;
    isActive: boolean;

    constructor(model: any = {}) {
        super();
        const {
            id, orgUnitId, manufacturerId, manufacturerName, vehicleTypeId, vehicleTypeName,
            name, code, seatingCapacity, luggageCapacity, transmission, fuelType, ac, imageUrl, isActive
        } = model;

        this.id = id;
        this.orgUnitId = orgUnitId;
        this.manufacturerId = manufacturerId;
        this.manufacturerName = manufacturerName;
        this.vehicleTypeId = vehicleTypeId;
        this.vehicleTypeName = vehicleTypeName;
        this.name = name;
        this.code = code;
        this.seatingCapacity = seatingCapacity;
        this.luggageCapacity = luggageCapacity;
        this.transmission = transmission;
        this.fuelType = fuelType;
        this.ac = ac;
        this.imageUrl = imageUrl;
        this.isActive = isActive;
    }
}

export class VehicleModelSerializer {
    fromJson(json: any): VehicleModel { return new VehicleModel(json); }
    toJson(model: any): any { return model; }
}

export class RentalPlanQueryOptions extends CoreQueryOptions {
    constructor(data: any = {}) {
        super(data);
    }

    override toQueryString() {
        return super.getParamByObject({});
    }
}

export class RentalPlan extends CoreResource {
    override id: string;
    orgUnitId: number;
    planName: string;
    planCode: string;
    vehicleModelId: number;
    vehicleModelName: string;
    dailyRate: number;
    weeklyRate: number;
    monthlyRate: number;
    securityDeposit: number;
    freeKmPerDay: number;
    extraKmRate: number;
    description: string;
    isActive: boolean;

    constructor(model: any = {}) {
        super();
        const {
            id, orgUnitId, planName, planCode, vehicleModelId, vehicleModelName,
            dailyRate, weeklyRate, monthlyRate, securityDeposit, freeKmPerDay,
            extraKmRate, description, isActive
        } = model;

        this.id = id;
        this.orgUnitId = orgUnitId;
        this.planName = planName;
        this.planCode = planCode;
        this.vehicleModelId = vehicleModelId;
        this.vehicleModelName = vehicleModelName;
        this.dailyRate = dailyRate;
        this.weeklyRate = weeklyRate;
        this.monthlyRate = monthlyRate;
        this.securityDeposit = securityDeposit;
        this.freeKmPerDay = freeKmPerDay;
        this.extraKmRate = extraKmRate;
        this.description = description;
        this.isActive = isActive;
    }
}

export class RentalPlanSerializer {
    fromJson(json: any): RentalPlan { return new RentalPlan(json); }
    toJson(model: any): any { return model; }
}

export class ServiceLocationQueryOptions extends CoreQueryOptions {
    constructor(data: any = {}) {
        super(data);
    }

    override toQueryString() {
        return super.getParamByObject({});
    }
}

export class ServiceLocation extends CoreResource {
    override id: string;
    orgUnitId: number;
    name: string;
    code: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    phone: string;
    email: string;
    isActive: boolean;

    constructor(model: any = {}) {
        super();
        const {
            id, orgUnitId, name, code, address, city, state, pincode, phone, email, isActive
        } = model;

        this.id = id;
        this.orgUnitId = orgUnitId;
        this.name = name;
        this.code = code;
        this.address = address;
        this.city = city;
        this.state = state;
        this.pincode = pincode;
        this.phone = phone;
        this.email = email;
        this.isActive = isActive;
    }
}

export class ServiceLocationSerializer {
    fromJson(json: any): ServiceLocation { return new ServiceLocation(json); }
    toJson(model: any): any { return model; }
}
