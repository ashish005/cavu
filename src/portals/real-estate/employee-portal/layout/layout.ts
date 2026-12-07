import {ChangeDetectorRef, Component, OnInit} from "@angular/core";
import {ActivatedRoute, Router} from "@angular/router";
import {AppPermissionService, buildEmployeeNav} from "@app-global";

@Component({
  templateUrl: './templates/layout.html',
  standalone: false,
  styles: [`::ng-deep ng-component{ display: contents;}`]
})
export class MainLayout implements OnInit {
  public navList: Array<any> = buildEmployeeNav(this.permService, [
      {
          key: 'Business',
          children:[
              { routeTo: ['dashboard'], icon:"fa fa-dashboard", key: 'Dashboard' },
              { routeTo: ['project'], icon:"fa fa-briefcase", key: 'Projects' },
              { routeTo: ['product'], icon:"fa fa-cubes", key: 'Services' }
          ]
      }
  ]);

  constructor(public router: Router, public activatedRoute: ActivatedRoute,
              public cdref: ChangeDetectorRef,
              public permService: AppPermissionService){
  }

  ngOnInit() {}

    onActivate(componentRef){}
    ngAfterContentChecked() { this.cdref.detectChanges(); }

    routeToUrl=(path)=> this.router.navigate([path], {relativeTo: this.activatedRoute});
}
