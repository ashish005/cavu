import { Component, EventEmitter, OnInit, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AiStudioService } from '../ai-studio.service';
@Component({selector:'app-thread-popup',standalone:true,imports:[CommonModule,FormsModule],
  template:`<div class="ce"><h3>New conversation thread</h3>
    <div class="f"><label>Channel *</label><select [(ngModel)]="channel"><option>email</option><option>sms</option><option>voice</option><option>chat</option></select></div>
    <div class="f"><label>Subject *</label><input [(ngModel)]="subject"/></div>
    <div class="f"><label>First message</label><textarea [(ngModel)]="firstMsg" rows="3"></textarea></div>
    <small class="err" *ngIf="err">{{err}}</small>
    <div class="foot"><button class="btn" (click)="cancel()">Cancel</button><button class="btn primary" [disabled]="busy" (click)="save()">Create thread</button></div></div>`})
export class ThreadPopupComponent {
  studio = inject(AiStudioService);
  channel='email'; subject=''; firstMsg='';
  async save(){ if(!this.subject.trim()){this.err='Subject required';return;} this.busy=true;this.err='';
    try{ const t=await this.studio.createThread(undefined,this.channel,this.subject.trim()).toPromise();
      if(this.firstMsg.trim()&&t) await this.studio.postMessage(t.id,'inbound',this.firstMsg.trim(), false).toPromise();
      this.onOk.emit(t);}catch(e:any){this.err=e?.message||'Failed';}finally{this.busy=false;} }
  @Output() onOk = new EventEmitter<any>();
  @Output() onCancel = new EventEmitter<any>();
  err = ''; busy = false;
  cancel() { this.onCancel.emit(null); }
}
