import { Component, EventEmitter, OnInit, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AiStudioService } from '../ai-studio.service';
@Component({selector:'app-workflow-popup',standalone:true,imports:[CommonModule,FormsModule],
  template:`<div class="ce"><h3>New workflow</h3>
    <div class="f"><label>Name *</label><input [(ngModel)]="name"/></div>
    <div class="f"><label>Steps (JSON)</label><textarea [(ngModel)]="def" rows="5" placeholder='[{"type":"score"},{"type":"email"}]'></textarea></div>
    <div class="f"><label>Cron schedule (optional)</label><input [(ngModel)]="cron" placeholder="0 9 * * 1-5"/></div>
    <small class="err" *ngIf="err">{{err}}</small>
    <div class="foot"><button class="btn" (click)="cancel()">Cancel</button><button class="btn primary" [disabled]="busy" (click)="save()">Create workflow</button></div></div>`})
export class WorkflowPopupComponent {
  studio = inject(AiStudioService);
  name='';def='[{"type":"score"},{"type":"notify"}]';cron='';
  async save(){ if(!this.name.trim()){this.err='Name required';return;} this.busy=true;this.err='';
    try{ const w=await this.studio.createWorkflow(this.name.trim(),this.def||'{}').toPromise();
      if(w){ await this.studio.activateWorkflow(w.id).toPromise();
        if(this.cron.trim()) await this.studio.createSchedule(w.id,this.cron.trim()).toPromise(); }
      this.onOk.emit(w);}catch(e:any){this.err=e?.message||'Failed';}finally{this.busy=false;} }
  @Output() onOk = new EventEmitter<any>();
  @Output() onCancel = new EventEmitter<any>();
  err = ''; busy = false;
  cancel() { this.onCancel.emit(null); }
}
