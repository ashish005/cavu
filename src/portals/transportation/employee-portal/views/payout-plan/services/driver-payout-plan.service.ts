import {Injectable, Injector} from "@angular/core";
import  { TmsResourceService } from "@app-global";
import {DriverPayoutPlan, DriverPayoutPlanSerializer} from "../domains/driver-payout-plan.serializer";

@Injectable()
export class DriverPayoutPlanService extends TmsResourceService<DriverPayoutPlan>{
  constructor(public override injector: Injector) { super(injector, 'driverPayoutPlan', new DriverPayoutPlanSerializer()); }
}
