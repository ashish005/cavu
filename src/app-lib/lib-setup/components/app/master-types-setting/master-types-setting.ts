import {Component, ElementRef, EventEmitter, Inject, Input, Output, ViewChild} from "@angular/core";
import {DOCUMENT} from "@angular/common";
import {ActivatedRoute, Router} from "@angular/router";

@Component({
  selector: 'master-type-options',
  templateUrl: './master-types-setting.html',
  standalone: false
})
export class MasterTypesSettingComponent{
  @ViewChild('masterTypeSetting', { static: true }) masterTypeSetting: ElementRef;
  @Input() list: any;
  @Output() cb: EventEmitter<any> = new EventEmitter<any>();

  constructor(@Inject(DOCUMENT) private document: Document, private router: Router, public activatedRoute: ActivatedRoute) {}

  toggleArea() {
    const {  navList } = this.list || { navList: []};
    if(navList.length == 1 && navList[0]?.children?.length == 1){
      this.showRoutes(navList[0].children[0]);
    } else {
      this.masterTypeSetting.nativeElement.classList.toggle('active');
    }
  }

  showRoutes(nav){
    const navUrl = `master-type/`+ nav.routeTo.join('/').toString();
    this.router.navigate([navUrl], {relativeTo: this.activatedRoute.parent});
  }
}
