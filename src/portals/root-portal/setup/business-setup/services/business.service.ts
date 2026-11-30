import {Injectable, Injector} from "@angular/core";
import {ASIDE_CLASS, ASIDE_SIZE, OrgResourceService, SharedService} from "@app-global";
import {catchError, map, Observable, of, tap} from "rxjs";
import {Business, BusinessSerializer} from "../domains/business.serializer";
import {OrgBranch, OrgBranchSerializer} from "../domains/org-branch.serializer";
import {CreateEditBusinessView} from "../components";

@Injectable()
export class BusinessService extends OrgResourceService<Business>{
  constructor(public override injector: Injector, public sharedService: SharedService) { super(injector, 'v1/tenant', new BusinessSerializer());}
  // GET /api/v1/tenant/{id} returns the full tenant record for the create/edit form
  public getById(id: string): Observable<any> {
    return this.httpClient.get(`${this.viewUrl}/${id}`, this.requestHeaders).pipe(
      map((resp: any) => resp?.data ?? resp),
      catchError(() => of(null))
    );
  }

    public activatOwner(orgId: string, body): Observable<any> {
        return this.httpClient.post(`${this.viewUrl}/${orgId}/activate`, body, this.requestHeaders);
    }

  showBusinessCEPopup(inputData: any, popupHeader: any, cb){
        const popup = {
            header: popupHeader,
            aside: ASIDE_CLASS.RIGHT,
            size: ASIDE_SIZE.W_75
        };

        const success = (resp) => {
            this.sharedService.destroy();
            cb();
        };
        const failure = (err) => {
            this.sharedService.destroy();
        };

        let modal$ = this.sharedService.showCustomPopup(CreateEditBusinessView, popup, inputData);
        modal$.then(success, failure);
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