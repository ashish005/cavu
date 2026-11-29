import {Injectable, Injector} from "@angular/core";
import {OrgResourceService} from "@app-global";
import {FeedbackRow, FeedbackQueryOptions, FEEDBACK_SERIALIZER, SupportStats} from "../domains/feedback.domain";

@Injectable()
export class FeedbackGridService extends OrgResourceService<FeedbackRow> {
    constructor(public override injector: Injector) { super(injector, 'v1/support/feedback', FEEDBACK_SERIALIZER); }
}
