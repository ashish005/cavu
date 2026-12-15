import {FeeByOrgBatch, FeeByOrgBatchSerializer} from "../domains/fee-by-org-batch.serializer";
import {Injectable, Injector} from "@angular/core";
import {EduResourceService} from "@app-global";

@Injectable()
export class FeeByOrgBatchService extends EduResourceService<FeeByOrgBatch>{
    constructor(public override injector: Injector) { super(injector, 'fee/batch', new FeeByOrgBatchSerializer());
  }
}
