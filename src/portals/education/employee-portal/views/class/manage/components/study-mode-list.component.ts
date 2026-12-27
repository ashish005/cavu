import {OrgClassModuleAPIResolver} from "../services/api-resolver.service";
import {Component, OnInit, OnDestroy} from "@angular/core";
import {FormBuilder} from "@angular/forms";
import {Subscription} from "rxjs";
import {StudyBoardTypeService, StudyModeTypeService} from "../services/study.service";
import {
  StudyBoardType,
  StudyBoardTypeQueryOptions, StudyModeType,
  StudyModeTypeQueryOptions
} from "../domains/study-type.serializer";

@Component({selector:'st-study-mode-list',
  standalone: false,
  templateUrl: './templates/study-mode-list.html'
})
export class StudyModeListComponent implements OnInit, OnDestroy {
  submitted: boolean = false;
  studyBoardCoreState: StudyBoardTypeQueryOptions;
  studyModeCoreState: StudyModeTypeQueryOptions;
  constructor(public fb: FormBuilder,
              private apiResolver: OrgClassModuleAPIResolver,
              private boardTypeService:  StudyBoardTypeService,
              private modeTypeService:  StudyModeTypeService) {
    this.studyBoardCoreState = new StudyBoardTypeQueryOptions();
    this.studyModeCoreState = new StudyModeTypeQueryOptions();
  }

  studyBoardList: Array<StudyBoardType>;
  studyModeList: Array<StudyModeType>;
  private boardSub: Subscription;
  private modeSub: Subscription;
  ngOnInit(){
    this.boardSub = this.boardTypeService.list(this.studyBoardCoreState).subscribe(r => {
      this.studyBoardList = r.entities;
    });
    this.modeSub = this.modeTypeService.list(this.studyModeCoreState).subscribe(r => {
      this.studyModeList = r.entities;
    });
  }
  ngOnDestroy(): void {
    this.boardSub?.unsubscribe();
    this.modeSub?.unsubscribe();
  }
}
