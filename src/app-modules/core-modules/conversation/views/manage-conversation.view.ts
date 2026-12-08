import {AfterViewInit, Component, Directive, Input, OnInit} from "@angular/core";
import {ActivatedRoute, Router} from "@angular/router";
import {FullDateFormatCell, ViewExtender} from "@app-global";
import {Conversation, ConversationQueryOptions} from "../domains/conversation.serializer";
import {ConversationService} from "../services/conversation.service";

@Component({
  standalone: false,
  templateUrl: './templates/manage-conversation.html'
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
