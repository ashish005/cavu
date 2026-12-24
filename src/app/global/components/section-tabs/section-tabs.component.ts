import {Component, OnInit, TemplateRef, ViewChild} from "@angular/core";
import {CommonModule} from "@angular/common";
import {ActivatedRoute, RouterModule} from "@angular/router";

/**
 * Section shell for grouped admin screens: child routes become header tabs. Forwards the active view's
 * pageTitleTemplate / actionTemplate to the layout header and appends the tab pills to the action slot.
 * Tabs come from the route's `data.tabs` ({path, label}); child routes not listed render without a pill
 * (editors, details) while their parent tab stays active.
 */
@Component({
    selector: 'section-tabs-shell',
    standalone: true,
    imports: [CommonModule, RouterModule],
    template: `
        <ng-template #shellActions>
            <ng-container *ngTemplateOutlet="viewActionTemplate"></ng-container>
            <div class="nav-active-border b-theme bottom sec-tabs ml-2">
                <a class="nav-link" *ngFor="let t of tabs" [routerLink]="[t.path]" routerLinkActive="active">{{ t.label }}</a>
            </div>
        </ng-template>
        <div class="d-flex flex-column flex" style="min-width: 0">
            <div class="d-flex flex" style="min-height: 0">
                <router-outlet (activate)="onActivate($event)"></router-outlet>
            </div>
        </div>`
})
export class SectionTabsShell implements OnInit {
    @ViewChild('shellActions', {static: true}) shellActions: TemplateRef<any>;

    pageTitleTemplate: TemplateRef<any> | null = null;
    actionTemplate: TemplateRef<any> | null = null;
    viewActionTemplate: TemplateRef<any> | null = null;

    readonly tabs: Array<{path: string; label: string}> = [];

    constructor(private route: ActivatedRoute) {
        this.tabs = this.route.snapshot.data?.['tabs'] || [];
    }

    ngOnInit() { this.actionTemplate = this.shellActions; }

    onActivate(view: any) {
        this.pageTitleTemplate = view?.pageTitleTemplate ?? null;
        this.viewActionTemplate = view?.actionTemplate ?? null;
    }
}
