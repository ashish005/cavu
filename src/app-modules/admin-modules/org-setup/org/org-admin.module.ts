import {NgModule} from "@angular/core";
import {CommonModule} from "@angular/common";
import {FormsModule} from "@angular/forms";
import {RouterModule, Routes} from "@angular/router";
import {AsidePanelComponent, GlobalModule} from "@app-global";
import {ORG_ADMIN_SERVICES} from "./services/org-admin-api.service";
import {OrgBrandingView, OrgFeaturesView, OrgProfileView, OrgSettingsView} from "./views/org-pages.view";
import {OrgBranchesView, OrgHostsView} from "./views/structure.view";
import {OrgAppearanceView} from "./views/appearance.view";
import {AppearanceEditorComponent} from "@app-global";

/**
 * Organisation management on the tenant API `api/v1/org-admin/*`: profile, regional settings, branding,
 * appearance, features, branches and host names. Mounted under `app/admin/setup/org`; the API checks each
 * caller's permission.
 */
export const ORG_ADMIN_ROUTES: Routes = [
    {path: 'profile', component: OrgProfileView, data: {title: 'Organisation profile', header: 'Organisation profile'}},
    {path: 'settings', component: OrgSettingsView, data: {title: 'Regional settings', header: 'Regional settings'}},
    {path: 'branding', component: OrgBrandingView, data: {title: 'Branding', header: 'Branding'}},
    {path: 'appearance', component: OrgAppearanceView, data: {title: 'Appearance', header: 'Appearance'}},
    {path: 'features', component: OrgFeaturesView, data: {title: 'Features', header: 'Features'}},
    {path: 'branches', component: OrgBranchesView, data: {title: 'Branches', header: 'Branches'}},
    {path: 'hosts', component: OrgHostsView, data: {title: 'Host names', header: 'Host names'}}
];

@NgModule({
    imports: [CommonModule, FormsModule, RouterModule.forChild(ORG_ADMIN_ROUTES), GlobalModule, AsidePanelComponent, AppearanceEditorComponent],
    providers: [ORG_ADMIN_SERVICES],
    declarations: [
        OrgProfileView, OrgSettingsView, OrgBrandingView, OrgFeaturesView,
        OrgBranchesView, OrgHostsView, OrgAppearanceView
    ]
})
export class OrgManagementAdminModule {}
