import {FeeByClass, FeeByClassSerializer} from "../domains/fee-by-class.serializer";
import {Injectable, Injector} from "@angular/core";
import {EduResourceService} from "@app-global";

@Injectable()
export class FeeByClassService extends EduResourceService<FeeByClass>{
  constructor(public override injector: Injector) { super(injector, 'fee/class', new FeeByClassSerializer()); }
}
