import {Component, OnInit} from "@angular/core";
import {ActivatedRoute, Router} from "@angular/router";

interface DocArticle {
  title: string;
  summary: string;
  body: string[];
}

interface DocSection {
  id: string;
  title: string;
  icon: string;
  articles: DocArticle[];
}

@Component({
  standalone: false,
  templateUrl: './templates/view.html'
})
export class DefaultView implements OnInit {
  searchText = '';
  expanded: string | null = null;

  sections: DocSection[] = [
    {
      id: 'getting-started', title: 'Getting Started', icon: 'fa-rocket',
      articles: [
        {
          title: 'Navigating the workspace',
          summary: 'Sidebar menus, header actions and the user account menu.',
          body: [
            'Use the sidebar on the left to move between work areas. Each group contains screens relevant to your role — items you cannot access are hidden automatically.',
            'The header shows notifications, quick actions, and your account menu. Click your avatar to open Profile, My Tasks, Messages, Documentation and Support.'
          ]
        },
        {
          title: 'Dashboard overview',
          summary: 'What the dashboard shows and how to use the widgets.',
          body: [
            'The dashboard summarizes your daily work: pending tasks, recent activity and key numbers for your organization.',
            'Widgets can be refreshed individually. Contact your administrator if a widget shows no data — it may be a permissions issue.'
          ]
        }
      ]
    },
    {
      id: 'my-work', title: 'My Work', icon: 'fa-check-square-o',
      articles: [
        {
          title: 'My Tasks',
          summary: 'View, filter and track tasks assigned to you.',
          body: [
            'My Tasks lists everything assigned to you. Switch between List, Board and Calendar views using the menu at the top.',
            'Tasks show schedules, last run and next run. Open a task to see details and update its status.'
          ]
        },
        {
          title: 'Messages',
          summary: 'Inbox, sent items, drafts and scheduled messages.',
          body: [
            'The Messages screen has folders for Inbox, Sent, Outbox and Drafts. Select a folder tab to switch views.',
            'Click a message to open its detail view. Scheduled deliveries show the planned send time.'
          ]
        }
      ]
    },
    {
      id: 'records', title: 'Records & Operations', icon: 'fa-database',
      articles: [
        {
          title: 'Parties & contacts',
          summary: 'Managing employees, clients and suppliers.',
          body: [
            'Party records are the people and organizations you work with. Use the contact groups in the sidebar to find them.',
            'Keep contact details up to date — they are used in documents, messages and reports.'
          ]
        },
        {
          title: 'Documents & vouchers',
          summary: 'Creating and tracking business documents.',
          body: [
            'Use the Quick Create panel in the sidebar to create vouchers such as Sale, Purchase and Stock Adjustment.',
            'Each voucher type shows which modules it belongs to (Accounting, Inventory, Orders).'
          ]
        }
      ]
    },
    {
      id: 'account', title: 'Account & Support', icon: 'fa-user-circle-o',
      articles: [
        {
          title: 'Your profile',
          summary: 'Account details, organization info and license.',
          body: [
            'Open Profile from your account menu to see your account details, organization information and license status.',
            'The Password & Security tab explains how to reset your password via the sign-in screen.'
          ]
        },
        {
          title: 'Getting help',
          summary: 'Raise a support ticket when you need assistance.',
          body: [
            'Use Support from your account menu to open the ticket list. Create a ticket describing the problem — include steps to reproduce it.',
            'You can track ticket status, replies and resolution from the same screen. For urgent issues, contact your administrator directly.'
          ]
        }
      ]
    }
  ];

  get visibleSections(): DocSection[] {
    const q = (this.searchText || '').trim().toLowerCase();
    if (!q) return this.sections;
    return this.sections
      .map(s => ({
        ...s,
        articles: s.articles.filter(a =>
          a.title.toLowerCase().includes(q) ||
          a.summary.toLowerCase().includes(q) ||
          a.body.join(' ').toLowerCase().includes(q))
      }))
      .filter(s => s.articles.length > 0);
  }

  toggle(articleKey: string): void {
    this.expanded = this.expanded === articleKey ? null : articleKey;
  }

  articleKey(section: DocSection, index: number): string {
    return `${section.id}-${index}`;
  }

  constructor(private router: Router,
              private _activatedRoute: ActivatedRoute) {
  }

  ngOnInit(){}
}
