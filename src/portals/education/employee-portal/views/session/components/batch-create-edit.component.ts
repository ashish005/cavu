import {Component, EventEmitter, Input, OnInit, Output, Directive, ViewChild, TemplateRef, OnDestroy} from "@angular/core";
import {FormArray, FormBuilder, FormGroup, Validators} from "@angular/forms";
import {Batch} from "../domains/batch.serializer";
import {ACTION_ENUM} from "@app-global";
import {BatchForm} from "../forms/batch.form";
import {SessionAPIResolver} from "../services/api.resolver";
import {OrgBatchService} from "../services/org-batch.service";
import {Subscription} from "rxjs";

@Component({
  standalone: false,
  selector: 'org-batch-create-edit',
  templateUrl: './templates/batch-create-edit.html'
})
export class OrgBatchCreateEditComponent extends BatchForm implements OnDestroy {
  @ViewChild('footerTemplate', { static: true }) public footerTemplate: TemplateRef<any>;
  @Input() id: string;

  @Input() set data(dataValue: Batch) {
    this.populateBatchForm(dataValue || <Batch>{});
  };

  @Output() onOk: EventEmitter<any> = new EventEmitter<any>();
  submitted: boolean;
  private submitSubscription: Subscription;
  get actionType(){ return (this.id)? ACTION_ENUM.UPDATE: ACTION_ENUM.ADD};
  constructor(public override fb: FormBuilder, public apiResolver: SessionAPIResolver, public service: OrgBatchService) {
    super(fb);
  }

  populateBatchForm(data: Batch){
    const startDate: any = data.startDate;
    this.customForm.get('name').setValue(data.name);
    this.formOrgSession.setValue(data.orgSessionId);
    this.formStartDate.setValue(startDate);
    this.formStudyMode.setValue(data.studyModeTypeId);
  }

  updateStudyMode(val){
    this.formStudyMode.setValue(val);
  }

  ngOnDestroy(): void {
    this.submitSubscription?.unsubscribe();
  }

  onSubmit(form) {
    // stop here if form is invalid
    if (form.invalid) {
      return;
    }
    this.submitted = true;


    const success = (resp)=>{
      this.submitted = false;
      this.onOk.emit(resp);
    };

    const failure = (resp)=>{
      this.submitted = false;
    };

    if(this.actionType == ACTION_ENUM.UPDATE && this.id) {
      this.submitSubscription = this.service.update(this.id, form.value).subscribe(success, failure);
    } else if(this.actionType == ACTION_ENUM.ADD) {
      this.submitSubscription = this.service.create(form.value).subscribe(success, failure);
    }
  }
}
