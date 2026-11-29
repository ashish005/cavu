import { Routes} from "@angular/router";
import {ServiceRequestLayoutComponent} from "./layout/layout";
import {OrgSupportTicketsView} from "./views/ticket-view";
import {FaqView} from "./views/faq.view";
import {ServiceRequestAPIResolver} from "./services/api.resolver";
import {OrgFeedbackView} from "./views/feedback-view";

export const Sr_Routes: Routes = [
  {
    path: '', component: ServiceRequestLayoutComponent, resolve: { items: ServiceRequestAPIResolver },
    children: [
      { path: '', pathMatch: 'full', redirectTo:'ticket' },
      { path: 'ticket', component: OrgSupportTicketsView, data: { title: 'Support Tickets'} },
      { path: 'feedback', component: OrgFeedbackView, data: { title: 'Feedback'} }
    ]
  },
  { path: 'faq', component: FaqView, data: { title: 'FAQ'} }
];

export const SR_VIEWS = [
  ServiceRequestLayoutComponent,
  OrgSupportTicketsView,
  OrgFeedbackView,
  FaqView
];

// For portal integration: export routes to be loaded lazily
export const ServiceRequestRoutes = Sr_Routes;
