import {Component} from "@angular/core";
import {ActivatedRoute, Router} from "@angular/router";
import {AuthService} from "@app-third-party";
import {AppSetupService} from "@app-global";

@Component({
  standalone: false,
  selector: 'app-profile-info',
  templateUrl: './templates/profile-info.html',
  styles: [`
    .info-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 14px; }
    .info-card { background: var(--st-card, #fff); border: 1px solid var(--st-border, #e2e8f0); border-radius: 10px; padding: 16px 18px; }
    .info-card-title { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: .5px; color: var(--st-muted, #64748b); margin-bottom: 12px; }
    .info-card-title i { color: #3b82f6; }
    .info-row { display: flex; justify-content: space-between; gap: 12px; padding: 6px 0; font-size: 13px; border-bottom: 1px dashed #f1f5f9; }
    .info-row:last-child { border-bottom: none; }
    .info-row span { color: var(--st-muted, #64748b); }
    .info-row b { color: var(--st-text, #1e293b); font-weight: 600; text-align: right; word-break: break-all; }
    .mono { font-family: monospace; font-size: 12px; }
    @media (max-width: 700px) { .info-grid { grid-template-columns: 1fr; } }
  `]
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
