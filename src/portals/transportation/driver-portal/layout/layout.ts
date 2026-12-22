import {ChangeDetectorRef, Component, OnInit} from "@angular/core";
import {ActivatedRoute, Router, RouterModule} from "@angular/router";
import {CommonModule} from "@angular/common";
import {GlobalModule} from "@app-global";

@Component({
  templateUrl: './templates/layout.html',
  standalone: true,
  imports: [CommonModule, GlobalModule, RouterModule],
  styles: [`
    :host{display:flex;flex-direction:column;height:100vh;height:100dvh}
    :host>.app{flex:1 1 auto;min-height:0;min-width:0}
    :host .app-content{min-height:0;min-width:0}
    :host .app-content>*{min-width:0}
    :host #content-main{flex:1 1 auto;min-height:0;min-width:0;overflow:auto}
    :host .app-aside{min-height:0!important;height:100%}
  `]
})
export class MainLayout implements OnInit {
    public navList: Array<any> = [
        {
            key: 'Trips',
            children:[
                { routeTo: ['dashboard'], icon:"fa fa-dashboard", key: 'Dashboard' },
            ]
        }
    ];
    constructor(public router: Router, public activatedRoute: ActivatedRoute,
                public cdref: ChangeDetectorRef){}

    ngOnInit() {}

    onActivate(componentRef){}
    ngAfterContentChecked() { this.cdref.detectChanges(); }

    routeToUrl=(path)=> this.router.navigate([path], {relativeTo: this.activatedRoute});
}
