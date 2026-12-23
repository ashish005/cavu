import {Component, Injector, Input, OnInit} from "@angular/core";
import {ActivatedRoute, Router, RouterLink, RouterModule} from "@angular/router";
import {AuthService} from "@app-third-party";
import {Observable} from "rxjs";
import {CommonModule} from "@angular/common";
import {AppSetupService} from "../../../services";
import {AppSetup} from "../../../services/models";
import {OrgLogoComponent} from "../org-logo/org-logo.component";
import {SupportUiService} from "../../support-center/support.service";

export class OrgHeaderCommonComponent {
  isAuthenticated$: Observable<boolean>;
  appSetup!: AppSetup;
  orgOptions!: any;
  orgLookup!: any;
  constructor(public appSetupService: AppSetupService, public authService: AuthService) {
    this.isAuthenticated$ = authService.isAuthenticated$;
    this.appSetup = this.appSetupService.appSetup;
  }

  logout = () => this.authService.logout();

  get email(): string {
    return this.authService.identityClaims
        ? (this.authService.identityClaims as any)['email']
        : '-';
  }

  get initials(): string {
    const raw = this.authService.username || this.email || '';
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

export interface AccountMenuItem { label: string; route: string[]; icon?: string }

/** Self-service entries shown in the header user menu. Employee portals mount all of
 *  these routes (profile, my-task, conversation, docs, support); portals without them
 *  pass a reduced `[accountMenu]`. */
export const DEFAULT_ACCOUNT_MENU: AccountMenuItem[] = [
    { label: 'Profile', route: ['profile'], icon: 'fa fa-user-circle-o' },
    { label: 'My Tasks', route: ['my-task'], icon: 'fa fa-check-square-o' },
    { label: 'Messages', route: ['conversation'], icon: 'fa fa-comments-o' },
    { label: 'Docs', route: ['docs'], icon: 'fa fa-file-text-o' },
    { label: 'Support', route: ['support'], icon: 'fa fa-life-ring' }
];

@Component({
    selector: 'org-header',
    templateUrl: './org-header.html',
    standalone: true,
  imports: [CommonModule, RouterLink, RouterModule, OrgLogoComponent]
})
export class OrgHeaderComponent extends OrgHeaderCommonComponent implements OnInit {
  @Input() accountMenu: AccountMenuItem[] = DEFAULT_ACCOUNT_MENU;
    constructor(public override appSetupService: AppSetupService, public override authService: AuthService,
                public router: Router, public activatedRoute: ActivatedRoute, public support: SupportUiService) {
      super(appSetupService, authService);
    }

    ngOnInit() {}

    routeToSupportPortal = (path) => this.router.navigate(['support', path], {relativeTo: this.activatedRoute.parent});
    routeToPath = (path) => this.router.navigate([path], {relativeTo: this.activatedRoute.parent});

  routeToUrl=(path)=> this.router.navigate([path], {relativeTo: this.activatedRoute});
  routeToSetupPath = (path) => this.router.navigate(['admin', 'setup', path], {relativeTo: this.activatedRoute.parent});
  routeToModulePath = (path: string) => this.router.navigate(['app', 'admin', ...path.split('/')], {relativeTo: this.activatedRoute.root});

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
export class OrgBasicHeaderComponent extends OrgHeaderCommonComponent implements OnInit {
  constructor(public override appSetupService: AppSetupService, public override authService: AuthService,
              public router: Router, public activatedRoute: ActivatedRoute, public support: SupportUiService) {
    super(appSetupService, authService);
  }
  ngOnInit() {}
}

@Component({
  selector: 'org-admin-header',
  templateUrl: './org-admin-header.html',
  standalone: true,
  imports: [CommonModule, OrgLogoComponent]
})
export class OrgAdminHeaderComponent extends OrgHeaderCommonComponent implements OnInit {
  constructor(public override appSetupService: AppSetupService, public override authService: AuthService,
              public router: Router, public activatedRoute: ActivatedRoute, public support: SupportUiService) {
    super(appSetupService, authService);
  }

  ngOnInit() {}
  goBackToEmployeePortal = () => this.router.navigate(['/'], {relativeTo: this.activatedRoute.root});

  routeToSetupPath = (path) => this.router.navigate(['admin', 'setup', path], {relativeTo: this.activatedRoute.parent});
  routeToModulePath = (path: string) => this.router.navigate(['app', 'admin', ...path.split('/')], {relativeTo: this.activatedRoute.root});
}