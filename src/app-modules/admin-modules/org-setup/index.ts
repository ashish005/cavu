import {NgModule} from "@angular/core";
import {CommonModule} from "@angular/common";
import {RouterModule, Routes} from "@angular/router";
import {GlobalModule} from "@app-global";

const SETUP_ROOT = '/app/admin/setup';

/** Routes of retired screens: known sub-paths go to their replacement, anything else to the area's main page. */
function legacyRedirects(map: Record<string, string>, fallback: string): Routes {
    return [
        {path: '', pathMatch: 'full', redirectTo: `${SETUP_ROOT}/${fallback}`},
        ...Object.entries(map).map(([from, to]) => ({path: from, redirectTo: `${SETUP_ROOT}/${to}`})),
        {path: '**', redirectTo: `${SETUP_ROOT}/${fallback}`}
    ];
}

/**
 * Organisation administration, split into three independently lazy-loaded modules:
 *   org/            — organisation profile, settings, branding, appearance, features, branches, host names
 *   org-access/     — roles & permissions, members, member types, member requirements, dashboards
 *   org-integration/— messaging, payment gateways, webhooks, integration activity
 * Each renders its own sidebar layout; the tenant API `api/v1/org-admin/*` checks each caller's permission.
 */
const routes: Routes = [{
    path: '', children: [
        {path: '', pathMatch: 'full', redirectTo: 'org/profile'},
        {path: 'org', loadChildren: () => import('./org').then(m => m.OrgManagementModule)},
        {path: 'access', loadChildren: () => import('./org-access').then(m => m.OrgAccessModule)},
        {path: 'integrations', loadChildren: () => import('./org-integration').then(m => m.OrgIntegrationModule)},
        // Earlier screens (served by the identity server) now live in org-admin; old links land on their replacements.
        {path: 'org-setup', children: legacyRedirects({
                'general/branch': 'org/branches',
                'general/host': 'org/hosts',
                'general/brand-image': 'org/branding',
                'general/office': 'org/settings',
                'config': 'org/settings',
                'features': 'org/features'
            }, 'org/profile')},
        {path: 'role-permission-setup', children: legacyRedirects({'users': 'access/members', 'contact': 'access/members'}, 'access/roles')},
        {path: 'module-access-setup', children: legacyRedirects({'user-type': 'access/member-types', 'dashboard': 'access/dashboards'}, 'access/requirements')},
        {path: 'integration', children: legacyRedirects({'payment': 'integrations/payments'}, 'integrations/messaging')},
        {path: '**', redirectTo: 'org/profile'}
    ]
}];

@NgModule({
    imports: [CommonModule, RouterModule.forChild(routes), GlobalModule]
})
export class OrgSetupManagerModule {}
