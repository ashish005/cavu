import {Injectable, Injector} from "@angular/core";
import {HttpRequest} from "@angular/common/http";
import {Observable} from "rxjs";
import {OrgResourceService} from "@app-global";
import {SupportTicketRow, SupportTicketQueryOptions, SUPPORT_TICKET_SERIALIZER} from "../domains/support.domain";

@Injectable()
export class SupportTicketGridService extends OrgResourceService<SupportTicketRow> {
    constructor(public override injector: Injector) { super(injector, 'v1/support/tickets', SUPPORT_TICKET_SERIALIZER); }

    saveSupportTicket(form: any): Observable<any> {
        const supportUrl = `${this.viewUrl}`;
        let {
            supportTypeId, mediaTypeId, header, message, file, includeScreenshot, ip, pageURL,
            emailId, phoneNumber,
            userTypeId, userId
        } = form;

        const formData = new FormData();
        if(includeScreenshot)
        {
            formData.append('file', file);
        }

        formData.append('supportTypeId', supportTypeId);
        formData.append('mediaTypeId', mediaTypeId);
        formData.append('header', header);
        formData.append('message', message);
        formData.append('ip', ip);
        formData.append('pageURL', pageURL);

        formData.append('emailId', emailId);
        formData.append('userTypeId', userTypeId);
        formData.append('userId', userId);
        formData.append('phoneNumber', phoneNumber);

        const request = new HttpRequest('POST', supportUrl, formData, super.getMultipartFileUploadRequestHeaders);
        return this.httpClient.request(request);
    }
}
