import {CoreQueryOptions, CoreResource} from "@app-global";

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
    renterId: string;
    identityVerificationId: string;
    documentTypeId: number;
    documentTypeName: string;
    documentNumber: string;
    frontPhoto: string;
    backPhoto: string;
    expiresAt: string;
    fieldValues: string;
    status: string;
    createdAt: string;

    constructor(model: any = {}) {
        super();
        const {
            id, orgUnitId, renterId, identityVerificationId, documentTypeId,
            documentTypeName, documentNumber, frontPhoto, backPhoto, expiresAt,
            fieldValues, status, createdAt
        } = model;

        this.id = id;
        this.orgUnitId = orgUnitId;
        this.renterId = renterId;
        this.identityVerificationId = identityVerificationId;
        this.documentTypeId = documentTypeId;
        this.documentTypeName = documentTypeName;
        this.documentNumber = documentNumber;
        this.frontPhoto = frontPhoto;
        this.backPhoto = backPhoto;
        this.expiresAt = expiresAt;
        this.fieldValues = fieldValues;
        this.status = status;
        this.createdAt = createdAt;
    }
}

export class DocumentSerializer {
    fromJson(json: any): Document { return new Document(json); }
    toJson(model: any): any { return model; }
}