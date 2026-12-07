import {
    Component,
    Input
} from '@angular/core';
import {ActivatedRoute, Router, RouterModule} from "@angular/router";
import {AuthService} from "@app-third-party";
import {CommonModule} from "@angular/common";

@Component({
  selector: 'org-aside',
  templateUrl:'./org-aside.html',
  //styles: [`:host{ display: contents; }`]
  standalone: true,
  imports: [ CommonModule, RouterModule ]
})
export class OrgAsideComponent {
    @Input() showInbox: boolean | string = false;
    public navList: Array<any>;
    @Input() set data(val: Array<any>){
        this.navList = val || [];
    };
  //activeFragment: any;
  constructor(public router: Router,
              public activatedRoute: ActivatedRoute,
              public authService: AuthService){
    //this.activeFragment = this.route.fragment.pipe(share());
  }

  routeToUrl(item) {
      this.router.navigate(item.routeTo, { relativeTo: this.activatedRoute.parent });
  }

  signout = () => this.authService.logout();

  get initials(): string {
    const raw = this.authService.username || this.authService.email || '';
    const parts = raw.split(/[^a-zA-Z]+/).filter(p => p.length > 0);
    let _name = '';
    if (parts.length > 0) {
      _name = parts[0][0].toUpperCase();
      if (parts[1]?.[0]) {
        _name += ' ' + parts[1][0].toUpperCase();
      }
    }
    return _name || '?';
  }
}
