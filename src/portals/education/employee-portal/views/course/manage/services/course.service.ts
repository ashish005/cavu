import {Injectable, Injector} from '@angular/core';
import  { EduResourceService } from "@app-global";
import {CourseListInfo, CourseListInfoSerializer} from "../domains/course-list-info.serializer";
import {Course, CourseQueryOptions, CourseSerializer} from "../domains/course.serializer";
import {CourseSection, CourseSectionSerializer} from "../domains/course-section.serializer";

@Injectable()
export class CourseListInfoService extends EduResourceService<CourseListInfo>{
  constructor(public override injector: Injector) { super(injector, 'course/list', new CourseListInfoSerializer()); }
}

@Injectable()
export class CourseService extends EduResourceService<Course>{
  constructor(public override injector: Injector) { super(injector, 'course', new CourseSerializer()); }
}

@Injectable()
export class CourseSectionService extends EduResourceService<CourseSection>{
  private query = new CourseQueryOptions();
  constructor(public override injector: Injector) { super(injector, 'course-section', new CourseSectionSerializer()); }
}

