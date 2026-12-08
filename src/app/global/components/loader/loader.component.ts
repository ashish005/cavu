import {Component, Input} from "@angular/core";
import {CommonModule} from "@angular/common";

@Component({
  selector: 'loader',
  templateUrl: './loader.html',
  standalone: true, imports: [ CommonModule ]
})
export class LoaderComponent {
  @Input() isLoading: boolean;
  @Input() count: number;
  constructor() {}
}
