import {Component} from "@angular/core";
import {ActivatedRoute, Router} from "@angular/router";
import {AuthService} from "@app-third-party";
import {AppSetupService} from "@app-global";

@Component({
  standalone: false,
  selector: 'app-profile-info',
  templateUrl: './templates/profile-info.html'
})
export class ProfileInfoView {
  constructor(public router: Router,
              public activatedRoute: ActivatedRoute,
              private authService: AuthService,
              private appSetupService: AppSetupService) {
  }

  get username(): string { const u = this.authService.username; return u && u !== '--' ? u : ''; }
  get email(): string { return this.authService.email !== '-' ? this.authService.email : ''; }
  get mobile(): string { return this.authService.mobile !== '-' ? this.authService.mobile : ''; }
  get userType(): string { return this.authService.userType !== '-' ? this.authService.userType : ''; }
  get userId(): string { return this.authService.userId !== '-' ? this.authService.userId : ''; }
  get orgId(): string { return this.authService.orgId || ''; }

  get orgName(): string { return this.appSetupService.appSetup?.name || ''; }
  get countryName(): string { return this.appSetupService.appSetup?.countryName || ''; }
  get softwareName(): string { return this.appSetupService.appSetup?.software?.name || ''; }
  get sectorLabel(): string { return (this.appSetupService.appSetup?.sectorMasterType || '').replace(/_/g, ' '); }
  get license(): any { return this.appSetupService.appSetup?.license; }
}
