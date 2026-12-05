import {Component, OnInit} from "@angular/core";
import {Router} from "@angular/router";
import {OAuthService} from "angular-oauth2-oidc";

@Component({
  standalone: false,
  template: `<div class="logout-callback-container">
    <h2>Signed out</h2>
    <p>Redirecting...</p>
  </div>`
})
export class LogoutCallbackView implements OnInit {
  constructor(private oauthService: OAuthService, private router: Router) {}

  ngOnInit(): void {
    // Post-logout cleanup: stop silent refresh, clear residual state, navigate home.
    try { this.oauthService.stopAutomaticRefresh(); } catch { /* ignore */ }
    this.router.navigate(['/home']);
  }
}


