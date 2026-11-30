import {CoreResource} from "@app-global";

class LookupItem {
  id: string;
  name: string;
  code?: string | null;

  constructor(model: any = <any>{}){
    this.id = model.id;
    this.name = model.name;
    this.code = model.code;
  }
}


export class ServiceRequestLookup extends CoreResource{
  types: Array<LookupItem> = [];
  severities: Array<LookupItem> = [];
  statuses: Array<LookupItem> = [];
  assignees: Array<LookupItem> = [];
  canManage: boolean;
  constructor(model: any = <any>{}){
    super();
    const { types, severities, statuses, assignees, canManage} = model;
    this.types = (types || []).map(r=> new LookupItem(r));
    this.severities = (severities || []).map(r=> new LookupItem(r));
    this.statuses = (statuses || []).map(r=> new LookupItem(r));
    this.assignees = (assignees || []).map(r=> new LookupItem(r));
    this.canManage = canManage;
  }
}

export class ServiceRequestLookupSerializer {
  fromJson(json: any): ServiceRequestLookup {
    return new ServiceRequestLookup(json);
  }

  toJson(data: any): any {
    return {};
  }
}
