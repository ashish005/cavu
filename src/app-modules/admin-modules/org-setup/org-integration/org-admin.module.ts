import {NgModule} from "@angular/core";
import {CommonModule} from "@angular/common";
import {FormsModule} from "@angular/forms";
import {RouterModule, Routes} from "@angular/router";
import {AsidePanelComponent, GlobalModule} from "@app-global";
import {ORG_ADMIN_SERVICES} from "./services/org-admin-api.service";
import {OrgIntegrationActivityView, OrgIntegrationEditorComponent, OrgIntegrationsView} from "./views/integrations.view";
import {AppearanceEditorComponent} from "@app-global";

/**
 * Integrations on the tenant API `api/v1/org-admin/*`: messaging, payment gateways, webhooks and the
 * integration activity log. Mounted under `app/admin/setup/integrations`; the API checks each caller's
 * permission.
 */
export const ORG_ADMIN_ROUTES: Routes = [
    {path: 'messaging', component: OrgIntegrationsView, data: {page: 'messaging', title: 'Messaging', header: 'Messaging'}},
    {path: 'payments', component: OrgIntegrationsView, data: {page: 'payments', title: 'Payment gateways', header: 'Payment gateways'}},
    {path: 'webhooks', component: OrgIntegrationsView, data: {page: 'webhooks', title: 'Webhooks', header: 'Webhooks'}},
    {path: 'activity', component: OrgIntegrationActivityView, data: {title: 'Integration activity', header: 'Integration activity'}}
];

@NgModule({
    imports: [CommonModule, FormsModule, RouterModule.forChild(ORG_ADMIN_ROUTES), GlobalModule, AsidePanelComponent, AppearanceEditorComponent],
    providers: [ORG_ADMIN_SERVICES],
    declarations: [
        OrgIntegrationsView, OrgIntegrationEditorComponent, OrgIntegrationActivityView
    ]
})
export class OrgIntegrationAdminModule {}
