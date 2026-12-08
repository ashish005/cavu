import {AfterViewInit, Component, Directive, Input, OnInit} from "@angular/core";
import {ActivatedRoute, Router} from "@angular/router";
import {FullDateFormatCell, ViewExtender} from "@app-global";
import {Conversation, ConversationQueryOptions} from "../domains/conversation.serializer";
import {ConversationService} from "../services/conversation.service";

@Component({
  standalone: false,
  templateUrl: './templates/manage-conversation.html',
  styles: [`
    .msg-page { display: flex; flex-direction: column; height: 100%; padding: 14px 18px 10px; }
    .msg-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
    .msg-title { margin: 0; font-size: 20px; font-weight: 700; color: var(--st-text, #1e293b); }
    .msg-sub { color: var(--st-muted, #64748b); font-size: 13px; }
    .msg-tabs .nav-link { border: none; background: none; color: var(--st-muted, #64748b); font-weight: 600; padding: 6px 12px; border-radius: 6px; }
    .msg-tabs .nav-link.active { background: #eef2ff; color: #4338ca; }
    .msg-list { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; }
    .msg-item {
      display: flex; gap: 12px; padding: 12px 14px; border-radius: 10px; cursor: pointer;
      background: var(--st-card, #fff); border: 1px solid var(--st-border, #e2e8f0);
      transition: border-color .15s, box-shadow .15s;
    }
    .msg-item:hover { border-color: #93c5fd; box-shadow: 0 2px 10px rgba(59,130,246,.07); }
    .msg-icon {
      width: 38px; height: 38px; border-radius: 10px; flex-shrink: 0;
      display: flex; align-items: center; justify-content: center; font-size: 15px;
    }
    .ch-email { background: #ecfdf5; color: #059669; }
    .ch-sms { background: #eff6ff; color: #2563eb; }
    .ch-inbox { background: #faf5ff; color: #7c3aed; }
    .ch-default { background: #f1f5f9; color: #64748b; }
    .msg-body { flex: 1; min-width: 0; }
    .msg-top { display: flex; justify-content: space-between; gap: 10px; align-items: baseline; }
    .msg-header { font-weight: 600; font-size: 14px; color: var(--st-text, #1e293b); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .msg-time { font-size: 11.5px; color: var(--st-muted, #94a3b8); flex-shrink: 0; }
    .msg-excerpt {
      font-size: 13px; color: var(--st-muted, #64748b); margin-top: 3px;
      display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
    }
    .msg-meta { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 8px; }
    .msg-badge { font-size: 11px; font-weight: 600; color: #475569; background: #f1f5f9; border-radius: 10px; padding: 2px 9px; }
    .msg-badge.ok { background: #ecfdf5; color: #047857; }
    .msg-empty { text-align: center; padding: 40px 0; color: var(--st-muted, #94a3b8); }
    .msg-footer { margin-top: 10px; }
  `]
})
export class ManageConversationView extends ViewExtender<Conversation> implements OnInit {
  view: string;
  readonly folders = [
    { key: 'inbox', label: 'Inbox' },
    { key: 'sent', label: 'Sent' },
    { key: 'outbox', label: 'Outbox' },
    { key: 'draft', label: 'Drafts' }
  ];
  override coreState: ConversationQueryOptions = new ConversationQueryOptions();
  constructor(public router: Router,
              public override activatedRoute: ActivatedRoute,
              public override service: ConversationService){
        super(activatedRoute, service);
        this.gridOptions.columnDefs = [
            {headerName: 'Name', field: 'name'},
            {headerName: 'Created Date', field: 'createdDate', cellTemplate: FullDateFormatCell},
            {headerName: 'modified Date', field: 'modifiedDate', cellTemplate: FullDateFormatCell}
        ];
    }

    iconFor(item: Conversation): string {
        if (item?.isEmail) return 'fa-envelope';
        if (item?.isSms) return 'fa-mobile';
        if (item?.isInbox) return 'fa-inbox';
        return 'fa-commenting-o';
    }

    iconClass(item: Conversation): string {
        if (item?.isEmail) return 'ch-email';
        if (item?.isSms) return 'ch-sms';
        if (item?.isInbox) return 'ch-inbox';
        return 'ch-default';
    }

    //public get getOrgUserId (){ return this.coreService.currentUser.id; }

    ngOnInit() {
      const { key } = this.activatedRoute.snapshot.data;
      this.view = key;
        (<ConversationQueryOptions>this.coreState).conversationType = this.view;
        //(<ConversationQueryOptions>this.coreState).orgUserId = this.getOrgUserId;
        super.populateGrid();
    }

    navigateToDetails(row){
        this.router.navigate([this.view, row.id, 'details'], {relativeTo: this.activatedRoute.parent});
    }
}
