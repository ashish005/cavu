import {Component, Injector, Input, OnInit} from "@angular/core";
import {ActivatedRoute, Router, RouterLink, RouterModule} from "@angular/router";
import {AuthService} from "@app-third-party";
import {Observable} from "rxjs";
import {CommonModule} from "@angular/common";
import {AppSetupService} from "../../../services";
import {AppSetup} from "../../../services/models";
import {OrgLogoComponent} from "../org-logo/org-logo.component";
import {SupportUiService} from "../../support-center/support.service";

@Component({
    selector: 'org-header',
    templateUrl: './org-header.html',
    standalone: true,
  imports: [CommonModule, RouterLink, RouterModule, OrgLogoComponent]
})
export class OrgHeaderComponent implements OnInit {
  isAuthenticated$: Observable<boolean>;
  appSetup!: AppSetup;
  orgOptions!: any;
  orgLookup!: any;
  @Input() isAdminView: boolean = false;
    constructor(public injector: Injector, public appSetupService: AppSetupService,
                public router: Router, public activatedRoute: ActivatedRoute,
                private authService: AuthService, public support: SupportUiService) {
      this.isAuthenticated$ = authService.isAuthenticated$;
    }

    ngOnInit() {
      this.appSetup = this.appSetupService.appSetup;
    }

    routeToSupportPortal = (path) => this.router.navigate(['support', path], {relativeTo: this.activatedRoute.parent});
    routeToPath = (path) => this.router.navigate([path], {relativeTo: this.activatedRoute.parent});
    goBackToEmployeePortal = () => this.router.navigate(['app'], {relativeTo: this.activatedRoute.root});

    routeToSetupPath = (path) => this.router.navigate(['admin', 'setup', path], {relativeTo: this.activatedRoute.parent});
    routeToModulePath = (path: string) => this.router.navigate(['app', 'admin', ...path.split('/')], {relativeTo: this.activatedRoute.root});

    logout = () => this.authService.logout();

    get email(): string {
      return this.authService.identityClaims
        ? (this.authService.identityClaims as any)['email']
        : '-';
    }

    get initials(): string {
      //const name = this.currentUser?.userName?.split(' ') || [];
      const name = 'A C';
      let _name = '';
      if (name?.length > 0) {
        _name = name[0][0];
        if (name[1] && name[1][0]) {
          _name += ' ' + name[1][0];
        }
      }
      return _name;
    }

  routeToUrl=(path)=> this.router.navigate([path], {relativeTo: this.activatedRoute});

  showBellPopup = () => this.support.open('bell');
  createSupportTicket = () => this.support.open('report');
  showSurveyPopup = () => this.support.open('feedback');
  showGlobalFilterPopup = () => this.appSetupService.showGlobalFilterPopup();
    updateLanguage = (lan) => null;
    // updateAppSession = (session) => this.coreService.updateAppSession(session);
    updateAppSession = (session) => null;
  toggleThemeSwitcher = () => this.appSetupService.toggleThemeSwitcher();
}

@Component({
  selector: 'org-basic-header',
  templateUrl: './org-basic-header.html',
  standalone: true,
  imports: [CommonModule, OrgLogoComponent]
})
export class OrgBasicHeaderComponent implements OnInit {
  isAuthenticated$: Observable<boolean>;
  appSetup!: AppSetup;
  orgOptions!: any;
  orgLookup!: any;
  @Input() isAdminView: boolean = false;
  constructor(public injector: Injector, public appSetupService: AppSetupService,
              public router: Router, public activatedRoute: ActivatedRoute,
              private authService: AuthService, public support: SupportUiService) {
    this.isAuthenticated$ = authService.isAuthenticated$;
  }

  ngOnInit() {
    this.appSetup = this.appSetupService.appSetup;
  }

  routeToSupportPortal = (path) => this.router.navigate(['support', path], {relativeTo: this.activatedRoute.parent});
  routeToPath = (path) => this.router.navigate([path], {relativeTo: this.activatedRoute.parent});
  goBackToEmployeePortal = () => this.router.navigate(['app'], {relativeTo: this.activatedRoute.root});

  routeToSetupPath = (path) => this.router.navigate(['admin', 'setup', path], {relativeTo: this.activatedRoute.parent});
  routeToModulePath = (path: string) => this.router.navigate(['app', 'admin', ...path.split('/')], {relativeTo: this.activatedRoute.root});

  logout = () => this.authService.logout();

  get email(): string {
    return this.authService.identityClaims
        ? (this.authService.identityClaims as any)['email']
        : '-';
  }

  get initials(): string {
    //const name = this.currentUser?.userName?.split(' ') || [];
    const name = 'A C';
    let _name = '';
    if (name?.length > 0) {
      _name = name[0][0];
      if (name[1] && name[1][0]) {
        _name += ' ' + name[1][0];
      }
    }
    return _name;
  }

  routeToUrl=(path)=> this.router.navigate([path], {relativeTo: this.activatedRoute});

  showBellPopup = () => this.support.open('bell');
  createSupportTicket = () => this.support.open('report');
  showSurveyPopup = () => this.support.open('feedback');
  showGlobalFilterPopup = () => this.appSetupService.showGlobalFilterPopup();
  updateLanguage = (lan) => null;
  // updateAppSession = (session) => this.coreService.updateAppSession(session);
  updateAppSession = (session) => null;
  toggleThemeSwitcher = () => this.appSetupService.toggleThemeSwitcher();
}
