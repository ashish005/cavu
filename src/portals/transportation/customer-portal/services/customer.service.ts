import {Injectable, Injector} from '@angular/core';
import {TmsResourceService} from "@app-global";
import {Customer, CustomerSerializer} from "../domains/customer.serializer";

/**
 * Customer (CLIENT) self-service integration against the TMS backend.
 *
 * NOTE: The TMS .NET backend currently exposes rider self-service under
 * `api/riders/*` (RiderAccountsController). There are no dedicated
 * `api/customers/*` controllers yet. This service follows the established
 * TmsResourceService pattern so it can be wired to customer endpoints as soon
 * as they are implemented on the backend. Update `endpoint` and method paths
 * to match the real customer contracts.
 */
@Injectable()
export class CustomerService extends TmsResourceService<Customer> {
    constructor(public override injector: Injector) {
        super(injector, 'customers', new CustomerSerializer());
    }

    getMe() {
        return this.httpClient.get(`${this.viewUrl}/me`, this.requestHeaders);
    }

    getMyBookings() {
        return this.httpClient.get(`${this.viewUrl}/me/bookings`, this.requestHeaders);
    }

    createBooking(data: any) {
        return this.httpClient.post(`${this.viewUrl}/me/bookings`, data, this.requestHeaders);
    }

    getMyPayments() {
        return this.httpClient.get(`${this.viewUrl}/me/payments`, this.requestHeaders);
    }
}
