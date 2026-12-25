import {ChangeDetectorRef, Component, Injector, OnDestroy, OnInit, TemplateRef, ViewChild} from '@angular/core';
import {ActivatedRoute, Router, RouterLink, RouterModule} from "@angular/router";

@Component({selector:'st-setup.layout',
  templateUrl: './templates/setup-layout.html',
    standalone: false
})
export class AdminSetupLayout{
    public navList: Array<any> = [];
    constructor(public router: Router, public activatedRoute: ActivatedRoute, public cdref: ChangeDetectorRef){}
    ngAfterContentChecked(){ this.cdref.detectChanges(); }
}
