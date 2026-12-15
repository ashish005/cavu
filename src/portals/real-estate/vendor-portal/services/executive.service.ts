import {Injectable, Injector} from '@angular/core';
import  { RmsResourceService } from "@app-global";
import {Executive, ExecutiveSerializer} from "../domains/executive.serializer";

@Injectable()
export class ExecutiveService extends RmsResourceService<Executive>{
    constructor(public override injector: Injector) {
        super(injector, 'vendorExecutive', new ExecutiveSerializer());
    }
}
