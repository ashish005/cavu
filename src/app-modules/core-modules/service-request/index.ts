import {NgModule} from "@angular/core";
import {CommonModule} from "@angular/common";
import {RouterModule} from "@angular/router";
import {ServiceRequestAPIResolver} from "./services/api.resolver";
import {Sr_Routes, SR_VIEWS} from "./service-request.routing";
import {SupportTicketGridService} from "./services/support-ticket.service";
import {FeedbackGridService} from "./services/feedback.service";
import {SR_COMPONENTS, SR_ENTRY_COMPONENTS} from "./components";
import {GlobalModule} from "@app-global";
import {TicketConversationService} from "./services/conversation-ticket.service";
import {ReactiveFormsModule, FormsModule} from "@angular/forms";
import {OrgSupportTicketsView} from "./views/ticket-view";
import {OrgFeedbackView} from "./views/feedback-view";
import {OrgAdminGridEvents} from "@app-global";


@NgModule({
    imports: [
        CommonModule, ReactiveFormsModule, FormsModule,
        RouterModule.forChild(Sr_Routes),
        GlobalModule
    ],
    providers: [ServiceRequestAPIResolver, SupportTicketGridService, FeedbackGridService, TicketConversationService, OrgAdminGridEvents],
    declarations: [SR_VIEWS, SR_COMPONENTS, OrgSupportTicketsView, OrgFeedbackView]
})

export class ServiceRequestModule{}
