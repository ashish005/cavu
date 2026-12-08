import {Component, EventEmitter, Input, Output, ViewChild} from "@angular/core";
import {CdkVirtualScrollViewport, ScrollingModule} from "@angular/cdk/scrolling";
import {CommonModule} from "@angular/common";
import {DynamicContentComponent} from "../responsive-table/table.component";

@Component({
  selector: 'virtual-scroll-viewport',
  templateUrl:'./virtual-scroll-viewport.html', standalone: true, imports: [CommonModule, ScrollingModule, DynamicContentComponent]
 /* */
})
export class VirtualScrollViewportComponent {
  @Input() list: Array<any>;
  @Input() rowTemplate: any;
  constructor(){}

  @ViewChild(CdkVirtualScrollViewport)
  public viewPort: CdkVirtualScrollViewport;

  public get inverseTranslation(): string {
    if (!this.viewPort || !this.viewPort["_renderedContentTransform"]) {
      return "translateY(0px)";
    }
    return this.viewPort["_renderedContentTransform"].replace(/translateY\((\d+)px\)/, "translateY(-$1px)");
  }

}
