import {Injectable, Injector} from "@angular/core";
import  { RmsResourceService } from "@app-global";
import {ClientContact, ClientContactSerializer} from "../domains/client-contact.serializer";

@Injectable()
export class ContactService extends RmsResourceService<ClientContact>{
    constructor(public override injector: Injector) { super(injector, 'contact', new ClientContactSerializer()); }
}
