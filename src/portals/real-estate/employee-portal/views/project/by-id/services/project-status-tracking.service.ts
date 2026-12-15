import {Injectable, Injector} from "@angular/core";
import  { RmsResourceService } from "@app-global";
import {StatusTracking, StatusTrackingSerializer} from "../domains/status-tracking.serializer";

@Injectable()
export class ProjectStatusTrackingService extends RmsResourceService<StatusTracking>{
    constructor(public override injector: Injector) { super(injector, 'projectStatusTracking', new StatusTrackingSerializer()); }
}
