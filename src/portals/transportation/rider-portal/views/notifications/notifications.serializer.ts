import {CoreQueryOptions, CoreResource} from "@app-global";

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
    riderId: string;
    channel: string;
    title: string;
    message: string;
    type: string;
    isRead: boolean;
    readAt: string;
    createdAt: string;

    constructor(model: any = {}) {
        super();
        const {
            id, riderId, channel, title, message, type, isRead, readAt, createdAt
        } = model;

        this.id = id;
        this.riderId = riderId;
        this.channel = channel;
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