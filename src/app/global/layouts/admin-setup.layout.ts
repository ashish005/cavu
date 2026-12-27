import {ChangeDetectorRef, Component, Injector, OnDestroy, OnInit, TemplateRef, ViewChild} from '@angular/core';
import {ActivatedRoute, Router, RouterLink, RouterModule} from "@angular/router";
import {CommonModule} from "@angular/common";
import {OrgAdminHeaderComponent} from "../components/org/org-header/org-header.component";

@Component({
  templateUrl: './templates/admin-setup.layout.html',
    standalone: true,
    imports: [CommonModule, RouterModule, OrgAdminHeaderComponent]
})
export class AdminSetupLayout{
    public navList: Array<any> = [];
    constructor(public router: Router, public activatedRoute: ActivatedRoute, public cdref: ChangeDetectorRef){}
    ngAfterContentChecked(){ this.cdref.detectChanges(); }
}
