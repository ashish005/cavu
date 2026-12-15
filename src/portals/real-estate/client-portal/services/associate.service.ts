import {Injectable, Injector} from '@angular/core';
import {Associate, AssociateSerializer} from "../domains/associate.serializer";
import  { RmsResourceService } from "@app-global";

@Injectable()
export class AssociateService extends RmsResourceService<Associate>{
    constructor(public override injector: Injector) { super(injector, 'customer/contact', new AssociateSerializer()); }
}
