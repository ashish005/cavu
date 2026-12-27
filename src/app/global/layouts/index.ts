import {Component} from "@angular/core";
import {RouterModule} from "@angular/router";
import {AdminSetupLayout} from "./setup.layout";
import {PreSetupLayout} from "./pre-setup.layout";
import {CoreLayout} from "./core-setup.layout";
import {EmployeePortalLayout} from "./employee-portal.layout";

@Component({
    template: `<router-outlet></router-outlet>`,
    standalone: true,
    imports: [RouterModule]
})
export class AdminLogLayout {
    public navList: Array<any> = [
        {
            isFLatChildren: true, key: 'main',
            children: [
                {routeTo: ['error'], icon: "fa fa-inbox", key: "Error Log"},
                {routeTo: ['data'], icon: "fa fa-paper-plane", key: "Data Log"},
                {routeTo: ['org-task'], icon: "fa fa-trash", key: "Org Task Log"},
            ]
        }
    ];
}

export { AdminSetupLayout} from "./setup.layout";
export {CoreLayout} from "./core-setup.layout";
export {PreSetupLayout} from "./pre-setup.layout";
export {EmployeePortalLayout} from "./employee-portal.layout";

export const ADMIN_LAYOUTS = [
    PreSetupLayout, AdminSetupLayout, CoreLayout
];
