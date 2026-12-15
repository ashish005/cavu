import {Injectable, Injector} from "@angular/core";
import {EduResourceService} from "@app-global";
import {StudentDocument, StudentDocumentSerializer} from "../domains/document.serializer";

@Injectable()
export class StudentDocumentService extends EduResourceService<StudentDocument> {
    constructor(public override injector: Injector) { super(injector, 'student/document', new StudentDocumentSerializer()); }
}
