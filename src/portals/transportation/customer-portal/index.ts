import {NgModule} from '@angular/core';
import {CommonModule} from "@angular/common";
import {FormsModule} from "@angular/forms";
import {RouterModule} from "@angular/router";
import {MainLayout} from "./layout/layout";
import {CUSTOMER_Routes} from "./customer-portal.routing";
import {DashboardView} from "./views/dashboard/main";
import {ProfileView} from "./views/profile/main";
import {BookingsView} from "./views/bookings/main";
import {BookRideCeComponent} from "./views/bookings/components/book-ride-ce.component";
import {DocumentsView} from "./views/documents/main";
import {UploadDocumentCeComponent} from "./views/documents/components/upload-document-ce.component";
import {NotificationsView} from "./views/notifications/main";
import {CatalogView} from "./views/catalog/main";
import {HubsView} from "./views/hubs/main";
import {ExploreView} from "./views/explore/explore.view";
import {AccountView} from "./views/account/account.view";
import {CustomerTripsView} from "./views/trips/trips.view";
import {AgreementsView} from "./views/agreements/agreements.view";
import {PaymentsView} from "./views/payments/payments.view";
import {DamagesView} from "./views/damages/damages.view";
import {ReportDamageCeComponent} from "./views/damages/components/report-damage-ce.component";
import {ActivityView} from "./views/activity/activity.view";
import {GlobalModule} from "@app-global";

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(CUSTOMER_Routes),
    GlobalModule
  ],
  providers: [],
  declarations: [
    DashboardView,
    ProfileView,
    BookingsView,
    DocumentsView,
    ReportDamageCeComponent,
    BookRideCeComponent,
    UploadDocumentCeComponent,
    NotificationsView,
    CatalogView,
    HubsView,
    ExploreView,
    AccountView,
    CustomerTripsView,
    AgreementsView,
    PaymentsView,
    DamagesView,
    ActivityView
  ]
})

export class TransportationCustomerPortal{}
