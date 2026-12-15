import  { EduResourceService } from "@app-global";
import {Injectable, Injector} from "@angular/core";
import {catchError, tap, throwError} from "rxjs";
import {FeePenaltyType, FeePenaltyTypeSerializer} from "../domains/fee-penalty-type.serializer";

@Injectable()
export class FeePenaltyTypeService extends EduResourceService<FeePenaltyType> {
  constructor(public override injector: Injector) { super(injector, 'feePenalityType', new FeePenaltyTypeSerializer()); }
}
