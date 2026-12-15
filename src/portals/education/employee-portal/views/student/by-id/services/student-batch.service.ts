import {Injectable, Injector} from "@angular/core";
import  { EduResourceService } from "@app-global";
import {StudentBatch, StudentBatchSerializer} from "../domains/batch.serializer";

@Injectable()
export class StudentBatchService extends EduResourceService<StudentBatch> {
    constructor(public override injector: Injector) { super(injector, 'studentBatch', new StudentBatchSerializer()); }
}

