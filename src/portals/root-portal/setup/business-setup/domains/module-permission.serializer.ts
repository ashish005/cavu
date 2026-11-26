import { CoreQueryOptions } from "@app-global";

export class ModulePermissionQueryOptions extends CoreQueryOptions {
    orgUnitId!: string;
    softwareId!: number;
    planId!: number;
    constructor(model: any = {}){ super(model); }

    override toQueryString (){
        const obj = {
          orgUnitId: this.orgUnitId,
          softwareId: this.softwareId,
          planId: this.planId
        };
        return this.getParamByObject(obj);
    }
}

export class ModulePermission {
    public id: string;
    public code: string;
    public name: string;
    public description: string;
    public parentId: number | string;
    public status: string;
    public isActive: boolean;
    public children: Array<ModulePermission>;

    constructor(model: any = {}){
        this.id = model.id;
        this.code = model.code;
        this.name = model.name;
        this.description = model.description;
        this.parentId = model.parentId;
        this.status = model.status;
        this.isActive = model.isActive;
        this.children = (model.children || []).map((r: any) => new ModulePermission(r));
    }
}

export class ModulePermissionSerializer {
  fromJson(json: any): ModulePermission {
    return new ModulePermission(json);
  }

  toJson(data: any): any {
    return data;
  }
}
