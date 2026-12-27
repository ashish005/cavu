import {EventEmitter, Injectable, Injector} from "@angular/core";
import {FeePaymentLookup, FeePaymentLookupSerializer} from "../domain/fee-payment.lookup";
import {Subscription} from "rxjs";
import {EduResourceService} from "@app-global";

@Injectable()
export class FeePaymentAPIResolver extends EduResourceService<FeePaymentLookup>{
    masterType: FeePaymentLookup;
    isLoading: boolean;
    constructor(public override injector: Injector) { super(injector, 'lookup/fee-payment', new FeePaymentLookupSerializer()); }

    resolve(cb) {
        this.isLoading = true;
        const success = (results) => {
            this.masterType = results['data'];
            cb(this.masterType);
            this.isLoading = false;
        };
        const failure = (err: any) => { this.isLoading = false; };
        const setup = this.read(this.apiVersion);
        return this.performRouteResolver({ name: 'Org Batch' }, setup, success, failure);
    }
}