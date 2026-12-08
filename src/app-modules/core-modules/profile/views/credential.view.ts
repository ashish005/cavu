import {Component} from "@angular/core";
import {ActivatedRoute, Router} from "@angular/router";
import {AuthService} from "@app-third-party";

@Component({
  standalone: false,
  templateUrl: './templates/profile-credential.html'
})
export class ProfileCredentialView {
  constructor(public router: Router, public activatedRoute: ActivatedRoute, private authService: AuthService) {
  }

  get email(): string { return this.authService.email !== '-' ? this.authService.email : ''; }

  onSignOut(): void {
    this.authService.logout();
  }
}
