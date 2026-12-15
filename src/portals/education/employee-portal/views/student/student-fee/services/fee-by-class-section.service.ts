import {FeeByClassSection, FeeByClassSectionSerializer} from "../domains/fee-by-class-section.serializer";
import {Injectable, Injector} from "@angular/core";
import {EduResourceService} from "@app-global";

@Injectable()
export class FeeByClassSectionService extends EduResourceService<FeeByClassSection>{
  constructor(public override injector: Injector) { super(injector, 'fee/class-section', new FeeByClassSectionSerializer()); }
}
