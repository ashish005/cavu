import {FeeByType, FeeByTypeSerializer} from "../domains/fee-by-type.serializer";
import {Injectable, Injector} from "@angular/core";
import {EduResourceService} from "@app-global";

@Injectable()
export class FeeByTypeService extends EduResourceService<FeeByType>{
  constructor(public override injector: Injector) { super(injector, 'fee/head', new FeeByTypeSerializer()); }
}
