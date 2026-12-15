import {Injectable, Injector} from '@angular/core';
import  { EduResourceService } from "@app-global";
import {Course, CourseSerializer} from "../domain/course.serializer";
import {CourseSection, CourseSectionSerializer} from "../domain/course-section.serializer";

@Injectable()
export class CourseService extends EduResourceService<Course>{
    constructor(public override injector: Injector) { super(injector, 'course', new CourseSerializer()); }
}

@Injectable()
export class CourseSectionService extends EduResourceService<CourseSection>{
    constructor(public override injector: Injector) { super(injector, 'course-section', new CourseSectionSerializer()); }
}