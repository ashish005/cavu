import {Injectable, Injector} from "@angular/core";
import {ActivatedRoute, ActivatedRouteSnapshot, Resolve} from "@angular/router";
import {ServiceRequestLookup, ServiceRequestLookupSerializer} from "../domains/lookup.serializer";
import {FeedbackRow, SupportStats} from "../domains/feedback.domain";
import {OrgResourceService, unwrap} from "@app-global"
import {catchError, map} from "rxjs";

@Injectable()
export class ServiceRequestAPIResolver extends OrgResourceService<ServiceRequestLookup> implements Resolve<any> {
  masterType: ServiceRequestLookup;
  stats: SupportStats | null = null;
  pageTitle: string;
  get actionType() {
    return {
      create: { text:'Create', 'loadingText': 'Creating' },
      update: { text:'Update', 'loadingText': 'Updating' },
      submit: { text:'Submit', 'loadingText': 'Submitting' }
    }
  };
  constructor(public override injector: Injector) { super(injector, 'support/lookups', new ServiceRequestLookupSerializer()); }

  resolve(route: ActivatedRouteSnapshot) {
    const success = (results) => { this.masterType = results['data']; };
    const failure = (err: any) => {};
    const setup = super.read(super.apiVersion);
    return super.performRouteResolver(route.data, setup, success, failure);
  }

  supportStats() {
    return this.httpClient.get(`${this.baseSectorAPIUrl}/v1/support/stats`, this.requestHeaders).pipe(
        map(r => unwrap<SupportStats>(r)), catchError(e => this.handleError(e, () => this.supportStats())));
  }
  reviewFeedback(id: string, status: string, reviewNote: string | null) {
    return this.httpClient.put(`${this.baseSectorAPIUrl}/v1/support/feedback/${id}`, {status, reviewNote}, this.requestHeaders).pipe(
        map(r => unwrap<FeedbackRow>(r)), catchError(e => this.handleError(e, () => this.reviewFeedback(id, status, reviewNote))));
  }
}
