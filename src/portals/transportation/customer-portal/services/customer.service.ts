import {Injectable, Injector} from '@angular/core';
import {Observable} from "rxjs";
import {map} from "rxjs/operators";
import {TmsResourceService} from "@app-global";
import {CoreResponse} from "@app-global";
import {
    Customer, CustomerSerializer,
    Booking, BookingSerializer,
    Document, DocumentSerializer,
    Notification, NotificationSerializer,
    VehicleModel, VehicleModelSerializer,
    RentalPlan, RentalPlanSerializer,
    ServiceLocation, ServiceLocationSerializer
} from "../domains/customer.serializer";

/**
 * Customer (CLIENT org user type) self-service integration against the TMS backend.
 * Backed by CustomerAccountsController (`api/customers/*`).
 *
 * Endpoints:
 *   POST   /api/customers/register           - location-first registration
 *   GET    /api/customers/me                 - current customer profile
 *   GET    /api/customers/me/bookings        - own bookings
 *   POST   /api/customers/me/bookings        - create booking
 *   GET    /api/customers/me/notifications   - own notifications
 *   POST   /api/customers/me/notifications/{id}/read - mark notification read
 *   GET    /api/customers/me/documents       - own documents
 *   POST   /api/customers/me/documents       - upload document
 */
@Injectable()
export class CustomerService extends TmsResourceService<Customer> {
    constructor(public override injector: Injector) {
        super(injector, 'customers', new CustomerSerializer());
    }

    /** GET /api/customers/me */
    getMe(): Observable<Customer> {
        return this.httpClient.get<Customer>(`${this.viewUrl}/me`, this.requestHeaders);
    }

    /** PUT /api/customers/me */
    updateMe(data: any) {
        return this.httpClient.put(`${this.viewUrl}/me`, data, this.requestHeaders);
    }

    /** GET /api/customers/me/bookings  -> CoreResponse<Booking[]> */
    getMyBookings(): Observable<CoreResponse<Booking[]>> {
        return this.httpClient.get<any>(`${this.viewUrl}/me/bookings`, this.requestHeaders)
            .pipe(
                map(resp => new CoreResponse<Booking[]>({
                    isSuccess: true,
                    message: "",
                    entities: Array.isArray(resp) ? resp : (resp?.entities || resp?.data || []),
                    count: resp?.count ?? (Array.isArray(resp) ? resp.length : 0),
                    hasNext: false,
                    hasPrevious: false
                }))
            );
    }

    /** POST /api/customers/me/bookings */
    createBooking(data: any) {
        return this.httpClient.post(`${this.viewUrl}/me/bookings`, data, this.requestHeaders);
    }

    /** GET /api/ride-booking-types -> booking type options for the booking form */
    getBookingTypes(): Observable<CoreResponse<any[]>> {
        return this.httpClient.get<any>(`${this.tmsSectorAPIUrl}/ride-booking-types`, this.requestHeaders)
            .pipe(
                map(resp => new CoreResponse<any[]>({
                    isSuccess: true,
                    message: "",
                    entities: Array.isArray(resp) ? resp : (resp?.entities || resp?.data || []),
                    count: resp?.count ?? (Array.isArray(resp) ? resp.length : 0),
                    hasNext: false,
                    hasPrevious: false
                }))
            );
    }

    /** GET /api/customers/me/notifications -> CoreResponse<Notification[]> */
    getMyNotifications(): Observable<CoreResponse<Notification[]>> {
        return this.httpClient.get<any>(`${this.viewUrl}/me/notifications`, this.requestHeaders)
            .pipe(
                map(resp => new CoreResponse<Notification[]>({
                    isSuccess: true,
                    message: "",
                    entities: Array.isArray(resp) ? resp : (resp?.entities || resp?.data || []),
                    count: resp?.count ?? (Array.isArray(resp) ? resp.length : 0),
                    hasNext: false,
                    hasPrevious: false
                }))
            );
    }

    /** POST /api/customers/me/notifications/{id}/read */
    markNotificationRead(id: number) {
        return this.httpClient.post(`${this.viewUrl}/me/notifications/${id}/read`, {}, this.requestHeaders);
    }

    /** GET /api/customers/me/documents -> CoreResponse<Document[]> */
    getMyDocuments(): Observable<CoreResponse<Document[]>> {
        return this.httpClient.get<any>(`${this.viewUrl}/me/documents`, this.requestHeaders)
            .pipe(
                map(resp => new CoreResponse<Document[]>({
                    isSuccess: true,
                    message: "",
                    entities: Array.isArray(resp) ? resp : (resp?.entities || resp?.data || []),
                    count: resp?.count ?? (Array.isArray(resp) ? resp.length : 0),
                    hasNext: false,
                    hasPrevious: false
                }))
            );
    }

    /** POST /api/customers/me/documents */
    uploadDocument(data: any) {
        return this.httpClient.post(`${this.viewUrl}/me/documents`, data, this.requestHeaders);
    }

    /** GET /api/document-types -> document type options for the upload form */
    getDocumentTypes(): Observable<CoreResponse<any[]>> {
        return this.httpClient.get<any>(`${this.tmsSectorAPIUrl}/document-types`, this.requestHeaders)
            .pipe(
                map(resp => new CoreResponse<any[]>({
                    isSuccess: true,
                    message: "",
                    entities: Array.isArray(resp) ? resp : (resp?.entities || resp?.data || []),
                    count: resp?.count ?? (Array.isArray(resp) ? resp.length : 0),
                    hasNext: false,
                    hasPrevious: false
                }))
            );
    }

    /** GET /api/rental-vehicle-models -> CoreResponse<VehicleModel[]> */
    getVehicleModels(): Observable<CoreResponse<VehicleModel[]>> {
        return this.httpClient.get<any>(`${this.tmsSectorAPIUrl}/rental-vehicle-models`, this.requestHeaders)
            .pipe(
                map(resp => new CoreResponse<VehicleModel[]>({
                    isSuccess: true,
                    message: "",
                    entities: Array.isArray(resp) ? resp : (resp?.entities || resp?.data || []),
                    count: resp?.count ?? (Array.isArray(resp) ? resp.length : 0),
                    hasNext: false,
                    hasPrevious: false
                }))
            );
    }

    /** GET /api/rental-plans -> CoreResponse<RentalPlan[]> */
    getRentalPlans(): Observable<CoreResponse<RentalPlan[]>> {
        return this.httpClient.get<any>(`${this.tmsSectorAPIUrl}/rental-plans`, this.requestHeaders)
            .pipe(
                map(resp => new CoreResponse<RentalPlan[]>({
                    isSuccess: true,
                    message: "",
                    entities: Array.isArray(resp) ? resp : (resp?.entities || resp?.data || []),
                    count: resp?.count ?? (Array.isArray(resp) ? resp.length : 0),
                    hasNext: false,
                    hasPrevious: false
                }))
            );
    }

    /** GET /api/service-locations -> CoreResponse<ServiceLocation[]> */
    getServiceLocations(): Observable<CoreResponse<ServiceLocation[]>> {
        return this.httpClient.get<any>(`${this.tmsSectorAPIUrl}/service-locations`, this.requestHeaders)
            .pipe(
                map(resp => new CoreResponse<ServiceLocation[]>({
                    isSuccess: true,
                    message: "",
                    entities: Array.isArray(resp) ? resp : (resp?.entities || resp?.data || []),
                    count: resp?.count ?? (Array.isArray(resp) ? resp.length : 0),
                    hasNext: false,
                    hasPrevious: false
                }))
            );
    }
}
