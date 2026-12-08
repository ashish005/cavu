import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {ASIDE_CLASS, ASIDE_SIZE, AppSetupService} from "@app-global";
import {AuthService} from "@app-third-party";

@Component({
  standalone: false,
  templateUrl: './layout.html',
  styles: [`
    :host { display: contents; }
    .profile-page { padding: 16px 20px 24px; }
    .profile-hero {
      display: flex; justify-content: space-between; align-items: center; gap: 16px;
      background: var(--st-card, #fff); border: 1px solid var(--st-border, #e2e8f0);
      border-radius: 12px; padding: 20px 24px; margin-bottom: 12px;
    }
    .hero-left { display: flex; align-items: center; gap: 16px; min-width: 0; }
    .profile-avatar {
      width: 64px; height: 64px; border-radius: 50%; flex-shrink: 0;
      display: flex; align-items: center; justify-content: center;
      background: linear-gradient(135deg, #3b82f6, #6366f1); color: #fff;
      font-size: 24px; font-weight: 700;
    }
    .hero-name { margin: 0 0 4px; font-size: 20px; font-weight: 700; color: var(--st-text, #1e293b); }
    .hero-sub { display: flex; flex-wrap: wrap; gap: 12px; font-size: 13px; color: var(--st-muted, #64748b); margin-bottom: 8px; }
    .hero-sub i { margin-right: 4px; }
    .hero-tags { display: flex; flex-wrap: wrap; gap: 6px; }
    .profile-badge {
      font-size: 11px; font-weight: 600; padding: 3px 10px; border-radius: 12px;
      background: #eef2ff; color: #4338ca; text-transform: capitalize;
    }
    .profile-badge.ghost { background: #f1f5f9; color: #475569; }
    .license-card { min-width: 200px; text-align: right; }
    .license-plan { font-size: 15px; font-weight: 700; color: var(--st-text, #1e293b); }
    .license-meta { font-size: 12px; color: var(--st-muted, #64748b); display: flex; gap: 10px; justify-content: flex-end; margin: 2px 0 6px; }
    .license-bar { height: 5px; border-radius: 3px; background: #e2e8f0; overflow: hidden; }
    .license-fill { height: 100%; background: linear-gradient(90deg, #22c55e, #3b82f6); border-radius: 3px; transition: width .3s; }
    .profile-tabs { border-bottom: 1px solid var(--st-border, #e2e8f0); margin-bottom: 16px; }
    .profile-tabs .nav-link { border: none; background: none; color: var(--st-muted, #64748b); font-weight: 600; padding: 8px 14px; }
    .profile-tabs .nav-link.active { color: #3b82f6; border-bottom: 2px solid #3b82f6; }
    .profile-body { display: grid; grid-template-columns: 1fr 280px; gap: 16px; align-items: start; }
    .side-card { background: var(--st-card, #fff); border: 1px solid var(--st-border, #e2e8f0); border-radius: 10px; padding: 14px 16px; margin-bottom: 12px; }
    .side-title { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: .5px; color: var(--st-muted, #64748b); margin-bottom: 10px; }
    .side-row { display: flex; justify-content: space-between; gap: 8px; font-size: 13px; padding: 4px 0; }
    .side-row span { color: var(--st-muted, #64748b); }
    .side-row b { color: var(--st-text, #1e293b); font-weight: 600; text-align: right; }
    .side-link { display: flex; align-items: center; gap: 8px; padding: 7px 8px; border-radius: 6px; font-size: 13px; color: var(--st-text, #334155); text-decoration: none; }
    .side-link:hover { background: #f1f5f9; color: #1d4ed8; }
    .side-link i { width: 16px; text-align: center; color: var(--st-muted, #64748b); }
    @media (max-width: 900px) { .profile-body { grid-template-columns: 1fr; } .profile-hero { flex-direction: column; align-items: flex-start; } }
  `]
})
export class ProfileLayout implements OnInit {
  user: any;

  constructor(private router: Router, private _activatedRoute: ActivatedRoute,
              private authService: AuthService, private appSetupService: AppSetupService) {
  }

  get displayName(): string {
    const u = this.authService.username;
    if (u && u !== '--') return u;
    const email = this.authService.email;
    return email && email !== '-' ? email.split('@')[0] : 'User';
  }

  get initials(): string {
    const parts = this.displayName.split(/[^a-zA-Z]+/).filter(p => p.length);
    let s = '';
    if (parts.length) {
      s = parts[0][0].toUpperCase();
      if (parts[1]?.[0]) s += parts[1][0].toUpperCase();
    }
    return s || '?';
  }

  get email(): string { return this.authService.email !== '-' ? this.authService.email : ''; }
  get mobile(): string { return this.authService.mobile !== '-' ? this.authService.mobile : ''; }
  get userType(): string { return (this.authService.userType || '').replace(/_/g, ' '); }

  get orgName(): string { return this.appSetupService.appSetup?.name || ''; }
  get countryName(): string { return this.appSetupService.appSetup?.countryName || ''; }
  get softwareName(): string { return this.appSetupService.appSetup?.software?.name || ''; }
  get sectorLabel(): string { return (this.appSetupService.appSetup?.sectorMasterType || '').replace(/_/g, ' '); }

  get license(): any { return this.appSetupService.appSetup?.license; }

  showPopup(data: any){
    const popup = {
      header: { text: `Profile :  ${ data.name }`, desc: 'Active Profile' },
      aside: ASIDE_CLASS.RIGHT,
      size: ASIDE_SIZE.W_50
    };

    const inputData: any = {
      id: data.id,
      data: data
    };
    // let modal$ = this.sharedService.showCustomPopup(SchedulerInfoComponent, popup, inputData);
    // modal$.then((resp)=>{
    //   this.sharedService.destroy();
    // }, (err)=>{
    //   this.sharedService.destroy();
    // });
  }

  ngOnInit(){}
}
