import {NgModule} from "@angular/core";
import {CommonModule} from "@angular/common";
import {FormsModule} from "@angular/forms";
import {RouterModule, Routes} from "@angular/router";
import {AsidePanelComponent, GlobalModule} from "@app-global";
import {ORG_ADMIN_SERVICES} from "./services/org-admin-api.service";
import {OrgMembersView, OrgRoleEditorComponent, OrgRolesView} from "./views/access.view";
import {OrgMemberTypesView, OrgRequirementsView} from "./views/structure.view";
import {OrgDashboardsView} from "./views/dashboards.view";
import {AppearanceEditorComponent} from "@app-global";

/**
 * Access management on the tenant API `api/v1/org-admin/*`: roles and permissions, members and their roles,
 * member types, member requirements and dashboards. Mounted under `app/admin/setup/access`; the API checks
 * each caller's permission.
 */
export const ORG_ADMIN_ROUTES: Routes = [
    {path: 'roles', component: OrgRolesView, data: {title: 'Roles and permissions', header: 'Roles and permissions'}},
    {path: 'members', component: OrgMembersView, data: {title: 'Members and roles', header: 'Members and roles'}},
    {path: 'member-types', component: OrgMemberTypesView, data: {title: 'Member types', header: 'Member types'}},
    {path: 'requirements', component: OrgRequirementsView, data: {title: 'Member requirements', header: 'Member requirements'}},
    {path: 'dashboards', component: OrgDashboardsView, data: {title: 'Dashboards', header: 'Dashboards'}}
];

@NgModule({
    imports: [CommonModule, FormsModule, RouterModule.forChild(ORG_ADMIN_ROUTES), GlobalModule, AsidePanelComponent, AppearanceEditorComponent],
    providers: [ORG_ADMIN_SERVICES],
    declarations: [
        OrgRolesView, OrgRoleEditorComponent, OrgMembersView,
        OrgMemberTypesView, OrgRequirementsView, OrgDashboardsView
    ]
})
export class OrgAccessAdminModule {}
