import {ChangeDetectorRef, Component, Injector, OnInit} from '@angular/core';
@Component({
    selector: 'app-body',
    template: `<router-outlet></router-outlet>`,
    standalone: false
})
export class AppComponent {
  title = 'Enrator';
}
