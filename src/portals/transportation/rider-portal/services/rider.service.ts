import {Injectable, Injector} from '@angular/core';
import {TmsResourceService} from "@app-global";
import {Rider, RiderSerializer} from "../domains/rider.serializer";

@Injectable()
export class RiderService extends TmsResourceService<Rider> {
    constructor(public override injector: Injector) {
        super(injector, 'riders', new RiderSerializer());
    }

    // Custom register endpoint - POST /api/riders/register
    register(data: any) {
        return this.httpClient.post(`${this.viewUrl}/register`, data, this.requestHeaders);
    }

    // Custom me endpoint - GET /api/riders/me
    getMe() {
        return this.httpClient.get(`${this.viewUrl}/me`, this.requestHeaders);
    }

    // Update own profile - PUT /api/riders/me
    updateMe(data: any) {
        return this.httpClient.put(`${this.viewUrl}/me`, data, this.requestHeaders);
    }

    // Custom me endpoints
    getMyBookings() {
        return this.httpClient.get(`${this.viewUrl}/me/bookings`, this.requestHeaders);
    }

    createBooking(data: any) {
        return this.httpClient.post(`${this.viewUrl}/me/bookings`, data, this.requestHeaders);
    }

    getMyAgreements() {
        return this.httpClient.get(`${this.viewUrl}/me/agreements`, this.requestHeaders);
    }

    getMyPayments() {
        return this.httpClient.get(`${this.viewUrl}/me/payments`, this.requestHeaders);
    }

    getMyDamages() {
        return this.httpClient.get(`${this.viewUrl}/me/damages`, this.requestHeaders);
    }

    getMyDocuments() {
        return this.httpClient.get(`${this.viewUrl}/me/documents`, this.requestHeaders);
    }

    uploadDocument(data: any) {
        return this.httpClient.post(`${this.viewUrl}/me/documents`, data, this.requestHeaders);
    }

    getMyNotifications() {
        return this.httpClient.get(`${this.viewUrl}/me/notifications`, this.requestHeaders);
    }

    markNotificationRead(id: number) {
        return this.httpClient.post(`${this.viewUrl}/me/notifications/${id}/read`, {}, this.requestHeaders);
    }

    markAllNotificationsRead() {
        return this.httpClient.post(`${this.viewUrl}/me/notifications/read-all`, {}, this.requestHeaders);
    }

    getMyActivity() {
        return this.httpClient.get(`${this.viewUrl}/me/activity`, this.requestHeaders);
    }

    getRiderDashboard() {
        return this.httpClient.get(`${this.viewUrl}/dashboard`, this.requestHeaders);
    }

    // Damage report via rental-agreements/{id}/damages endpoint
    reportDamage(rentalId: string, data: any) {
        return this.httpClient.post(`${this.tmsSectorAPIUrl}/rental-agreements/${rentalId}/damages`, data, this.requestHeaders);
    }

    // Ride booking types lookup - GET /api/ride-booking-types
    getBookingTypes() {
        return this.httpClient.get(`${this.tmsSectorAPIUrl}/ride-booking-types`, this.requestHeaders);
    }

    // Document types lookup - GET /api/document-types
    getDocumentTypes() {
        return this.httpClient.get(`${this.tmsSectorAPIUrl}/document-types`, this.requestHeaders);
    }

    // Service locations lookup - GET /api/service-locations (registration picker)
    getServiceLocations() {
        return this.httpClient.get(`${this.tmsSectorAPIUrl}/service-locations`, this.requestHeaders);
    }
}