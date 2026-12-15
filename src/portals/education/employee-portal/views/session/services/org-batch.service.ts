import {Injectable, Injector} from "@angular/core";
import {Batch, BatchSerializer} from "../domains/batch.serializer";
import  { EduResourceService } from "@app-global"

@Injectable()
export class OrgBatchService extends EduResourceService<Batch>{
    constructor(public override injector: Injector) {
        super(injector, 'orgBatch', new BatchSerializer());
    }
}