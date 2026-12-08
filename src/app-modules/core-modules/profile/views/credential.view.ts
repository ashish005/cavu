import {Component} from "@angular/core";
import {ActivatedRoute, Router} from "@angular/router";
import {AuthService} from "@app-third-party";

@Component({
  standalone: false,
  templateUrl: './templates/profile-credential.html',
  styles: [`
    .security-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 14px; }
    .security-card { background: var(--st-card, #fff); border: 1px solid var(--st-border, #e2e8f0); border-radius: 10px; padding: 18px 20px; }
    .security-title { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 700; color: var(--st-text, #1e293b); margin-bottom: 12px; }
    .security-title i { color: #3b82f6; width: 18px; text-align: center; }
    .security-row { display: flex; justify-content: space-between; gap: 12px; font-size: 13px; padding: 7px 0; border-bottom: 1px dashed #f1f5f9; }
    .security-row:last-child { border-bottom: none; }
    .security-row span { color: var(--st-muted, #64748b); }
    .security-row b { color: var(--st-text, #1e293b); font-weight: 600; text-align: right; }
    .security-note { font-size: 12.5px; color: var(--st-muted, #64748b); line-height: 1.55; margin-top: 12px; }
    .security-note i { margin-right: 6px; color: #3b82f6; }
    .security-actions { display: flex; gap: 10px; margin-top: 14px; flex-wrap: wrap; }
    .btn-link-block { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; color: #2563eb; text-decoration: none; padding: 6px 0; }
    .btn-link-block:hover { text-decoration: underline; }
  `]
})
export class ProfileCredentialView {
  constructor(public router: Router, public activatedRoute: ActivatedRoute, private authService: AuthService) {
  }

  get email(): string { return this.authService.email !== '-' ? this.authService.email : ''; }

  onSignOut(): void {
    this.authService.logout();
  }
}
