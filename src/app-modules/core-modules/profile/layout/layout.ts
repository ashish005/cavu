import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {ASIDE_CLASS, ASIDE_SIZE, AppSetupService} from "@app-global";
import {AuthService} from "@app-third-party";

@Component({
  standalone: false,
  templateUrl: './layout.html'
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
