import {Injectable, Injector} from '@angular/core';
import {CoreEndpointBase, RmsResourceService} from "@app-global";
import {Project, ProjectSerializer} from "../domains/project.serializer";

@Injectable()
export class ProjectService extends RmsResourceService<Project>{
  constructor(public override injector: Injector) { super(injector, 'project', new ProjectSerializer()); }
}
