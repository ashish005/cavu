import {
    AfterViewInit,
    Component,
    ElementRef,
    EventEmitter,
    Input,
    Output, TemplateRef,
    ViewChild
} from "@angular/core";
import {CommonModule} from "@angular/common";
import {NgSelectModule} from "@ng-select/ng-select";
import {FormsModule} from "@angular/forms";

@Component({
  selector: 'select-dropdown',
  templateUrl: './templates/select-dropdown.html',
  standalone: true,
  imports: [CommonModule, FormsModule, NgSelectModule]
})
export class SelectDropdownComponent implements AfterViewInit {
  @Input() contentTemplate: TemplateRef<any>;
  @Input() items:Array<any> = [];
  @Input() title: string;
  //@Input() selected: string;
  @Input() disabled?: boolean = false;
  @Input() addNewEnabled?: boolean = false;
  @Input() bindLabel : string = "name";
  @Input() bindValue : string = "id";

  @Input() control: any;

  @Output() cb: EventEmitter<string> = new EventEmitter<string>();

  constructor(){}

  onChange(e){
      this.cb.emit(this.control.value);
  }

  ngAfterViewInit(){
    const itemCount = (this.items || []).length;
    if(itemCount == 1){
      const item = this.items[0][this.bindValue];
      this.control.setValue(item);
    }
  }
}
