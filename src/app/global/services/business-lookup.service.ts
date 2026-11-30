import {inject, Injectable, Injector} from '@angular/core';
import {CoreEndpointBase} from "./endpoint-base.service";
import {ActivatedRouteSnapshot, Resolve, Router} from "@angular/router";
import {BusinessLookup} from "./models";

@Injectable()
export class BusinessAPIResolver extends CoreEndpointBase implements Resolve<any> {
    masterType: BusinessLookup;
    constructor(public override injector: Injector) { super(injector); }

    resolve(route: ActivatedRouteSnapshot) {
        const success = (results) => {
            this.masterType = new BusinessLookup(results.data);
        };
        const failure = (err: any) => {};
        const setup = this.httpClient.get(
            this.baseSectorAPIUrl + `/v1/orgBusinessLookup/business-setup`,
            this.requestHeaders
        );
        //const setup = this.read(this.coreService.apiVersion);
        return this.performRouteResolver(route.data, setup, success, failure);
    }
}
