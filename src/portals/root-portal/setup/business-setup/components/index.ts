import {CreateEditBusinessView} from "./create-edit-business.component";
import {BusinessActionsCell, BusinessCell, HostNamesCell, OrgBranchNameCell} from "./grid.cell.component";
import {OrgModulePermissionComponent} from "./module-permission.component";
import {ModulePermissionGridComponent} from "./module-permission-grid.component";
import {OrgBranchesComponent} from "./org-branches.component";

export {CreateEditBusinessView} from "./create-edit-business.component";
export {HostNamesCell, BusinessActionsCell} from "./grid.cell.component";

export const BUSINESS_COMPONENT = [
    CreateEditBusinessView, OrgModulePermissionComponent, ModulePermissionGridComponent,
    OrgBranchesComponent,
    BusinessCell, HostNamesCell, BusinessActionsCell, OrgBranchNameCell
];
export const BUSINESS_ENTRY_COMPONENT = [];