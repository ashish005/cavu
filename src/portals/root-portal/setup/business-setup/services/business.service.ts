import {Injectable, Injector} from "@angular/core";
import {OrgResourceService} from "@app-global";
import {catchError, map, Observable, of, tap} from "rxjs";
import {Business, BusinessSerializer} from "../domains/business.serializer";
import {OrgBranch, OrgBranchSerializer} from "../domains/org-branch.serializer";

@Injectable()
export class BusinessService extends OrgResourceService<Business>{
  constructor(public override injector: Injector) { super(injector, 'v1/tenant', new BusinessSerializer());}

  public trialRegister(item: any): Observable<any> {
    return this.httpClient.post(this.viewUrl + '/trialRegister', item)
        .pipe(
            tap(data => data),
            catchError(error => error)
        );
  }

  // GET /api/v1/tenant/{id} returns the full tenant record for the create/edit form
  public getById(id: string): Observable<any> {
    return this.httpClient.get(`${this.viewUrl}/${id}`, this.requestHeaders).pipe(
      map((resp: any) => resp?.data ?? resp),
      catchError(() => of(null))
    );
  }
}

@Injectable()
export class OrgBranchService extends OrgResourceService<OrgBranch>{
    constructor(public override injector: Injector) { super(injector, 'v1/branch', new OrgBranchSerializer());}

    public seed(item: any): Observable<any> {
        return this.httpClient.post(this.viewUrl + `/seed`, item)
            .pipe(
                tap(data => data),
                catchError(error => error)
            );
    }
}