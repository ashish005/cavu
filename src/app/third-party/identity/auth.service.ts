import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { OAuthErrorEvent, OAuthService } from 'angular-oauth2-oidc';
import { BehaviorSubject, combineLatest, Observable } from 'rxjs';
import { filter, map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class AuthService {
  // constructor(private oauthService: OAuthService) {
  //   this.oauthService.configure(getAuthConfig());
  //   this.oauthService.loadDiscoveryDocumentAndTryLogin().then(() => {
  //     if (!this.oauthService.hasValidAccessToken()) {
  //       this.oauthService.initCodeFlow();
  //     }
  //   });
  //
  //   this.oauthService.setupAutomaticSilentRefresh();
  // }
  //
  // login() {
  //   this.oauthService.initCodeFlow();
  // }
  //
  // logout() {
  //   this.oauthService.logOut();
  // }
  //
  // get identity() {
  //   return this.oauthService.getIdentityClaims();
  // }
  //
  // get token() {
  //   return this.oauthService.getAccessToken();
  // }
  //
  refresh() { return this.oauthService.refreshToken(); }
  private isAuthenticatedSubject$ = new BehaviorSubject<boolean>(false);
  public isAuthenticated$ = this.isAuthenticatedSubject$.asObservable();

  private isDoneLoadingSubject$ = new BehaviorSubject<boolean>(false);
  public isDoneLoading$ = this.isDoneLoadingSubject$.asObservable();

  /**
   * Publishes `true` if and only if (a) all the asynchronous initial
   * login calls have completed or errorred, and (b) the user ended up
   * being authenticated.
   *
   * In essence, it combines:
   *
   * - the latest known state of whether the user is authorized
   * - whether the ajax calls for initial log in have all been done
   */
  public canActivateProtectedRoutes$: Observable<boolean> = combineLatest([
    this.isAuthenticated$,
    this.isDoneLoading$
  ]).pipe(map(values => values.every(b => b)));

  private readonly accessTokenStorageKey: string;

  private navigateToLoginPage() {
    // TODO: Remember current URL
    this.router.navigateByUrl('/login-callback');
  }

  constructor(private oauthService: OAuthService, private router: Router) {
    const hostname = window.location.hostname;
    const tenant = hostname.split('.')[0];
    const prefix = tenant ? `${tenant}_` : '';
    this.accessTokenStorageKey = `${prefix}access_token`;
    // Useful for debugging:
    this.isDoneLoadingSubject$.next(true);
    this.oauthService.events.subscribe(event => {
      if (event instanceof OAuthErrorEvent) {
        console.error('OAuthErrorEvent Object:', event);
      } else {
        console.warn('OAuthEvent Object:', event);
      }
    });

    // THe following cross-tab communication of fresh access tokens works usually in practice,
    // but if you need more robust handling the community has come up with ways to extend logic
    // in the library which may give you better mileage.
    // See: https://github.com/jeroenheijmans/sample-angular-oauth2-oidc-with-auth-guards/issues/2
    // Until then we'll stick to this:
    window.addEventListener('storage', (event) => {
      // The `key` is `null` if the event was caused by `.clear()`
      if (event.key !== this.accessTokenStorageKey && event.key !== null) {
        return;
      }

      console.warn('Noticed changes to access_token (most likely from another tab), updating isAuthenticated');
      this.isAuthenticatedSubject$.next(this.oauthService.hasValidAccessToken());

      if (!this.oauthService.hasValidAccessToken()) {
        this.navigateToLoginPage();
      }
    });

    this.oauthService.events
      .subscribe(_ => {
        this.isAuthenticatedSubject$.next(this.oauthService.hasValidAccessToken());
      });
    this.isAuthenticatedSubject$.next(this.oauthService.hasValidAccessToken());

    this.oauthService.events
      .pipe(filter(e => ['token_received'].includes(e.type)))
      .subscribe(e => {
        console.log('Token received event, fetching user profile...');
        this.oauthService.loadUserProfile().then(() => {
          console.log('User profile loaded successfully');
        }).catch(err => {
          console.error('Failed to load user profile:', err);
        });
      });

    this.oauthService.events
      .pipe(filter(e => ['session_terminated', 'session_error'].includes(e.type)))
      .subscribe(e => this.navigateToLoginPage());

    this.oauthService.setupAutomaticSilentRefresh();
  }

  public runInitialLoginSequence(): Promise<void> {
    console.log('[AuthService] runInitialLoginSequence started');
    console.log('[AuthService] Current URL:', window.location.href);
    console.log('[AuthService] Has valid token:', this.oauthService.hasValidAccessToken());
    
    if (location.hash) {
      console.log('[AuthService] Encountered hash fragment, plotting as table...');
      console.table(location.hash.substr(1).split('&').map(kvp => kvp.split('=')));
    }

    return this.oauthService.loadDiscoveryDocumentAndTryLogin()
      .then(() => {
        console.log('[AuthService] loadDiscoveryDocumentAndTryLogin completed');
        this.isDoneLoadingSubject$.next(true);
        
        // If we have a valid token after tryLogin, load user profile
        if (this.oauthService.hasValidAccessToken()) {
          console.log('[AuthService] Token already valid, loading user profile...');
          this.oauthService.loadUserProfile().then(() => {
            console.log('[AuthService] User profile loaded');
          }).catch(err => {
            console.error('[AuthService] Failed to load user profile:', err);
          });
        } else {
          console.log('[AuthService] No valid token after tryLogin');
        }
        
        // Check for state to redirect after login
        if (this.oauthService.state && this.oauthService.state !== 'undefined' && this.oauthService.state !== 'null') {
          let stateUrl = this.oauthService.state;
          if (stateUrl.startsWith('/') === false) {
            stateUrl = decodeURIComponent(stateUrl);
          }
          console.log(`[AuthService] Redirecting to state: ${stateUrl}`);
          this.router.navigateByUrl(stateUrl);
        }
        
        return undefined;
      })
      .catch(err => {
        console.error('[AuthService] Login sequence error:', err);
        this.isDoneLoadingSubject$.next(true);
        return undefined;
      });

    /*return this.oauthService.loadDiscoveryDocumentAndTryLogin()

    // 0. LOAD CONFIG:
    // First we have to check to see how the IdServer is
    // currently configured:
    //return this.oauthService.loadDiscoveryDocument()

    // For demo purposes, we pretend the previous call was very slow
      //.then(() => new Promise<void>(resolve => setTimeout(() => resolve(), 1500)))

      // 1. HASH LOGIN:
      // Try to log in via hash fragment after redirect back
      // from IdServer from initImplicitFlow:
      // .then(() => this.oauthService.tryLogin())
      //return this.oauthService.tryLogin()
      .then(() => {
        if (this.oauthService.hasValidAccessToken()) {
          return Promise.resolve();
        }

        // 2. SILENT LOGIN:
        // Try to log in via a refresh because then we can prevent
        // needing to redirect the user:
        return this.oauthService.silentRefresh()
          .then(() => {
            return Promise.resolve();
          })
          .catch(result => {
            // Subset of situations from https://openid.net/specs/openid-connect-core-1_0.html#AuthError
            // Only the ones where it's reasonably sure that sending the
            // user to the IdServer will help.
            const errorResponsesRequiringUserInteraction = [
              'interaction_required',
              'login_required',
              'account_selection_required',
              'consent_required',
            ];
            let needsLogin = (errorResponsesRequiringUserInteraction.indexOf(result?.reason?.error) >= 0);

            switch (result?.type) {
              case 'silent_refresh_timeout':
              case 'silent_refresh_error':
                needsLogin = true;
                console.warn('Session expired or failed to refresh silently.');
                break;
              default: break;
            }

            if (needsLogin) {
              this.oauthService.initLoginFlow(); // fallback: redirect to login
              // 3. ASK FOR LOGIN:
              // At this point we know for sure that we have to ask the
              // user to log in, so we redirect them to the IdServer to
              // enter credentials.
              //
              // Enable this to ALWAYS force a user to login.
              //
              // Instead, we'll now do this:
              console.warn('User interaction is needed to log in, we will wait for the user to manually log in.');
              return Promise.resolve();
            }

            // We can't handle the truth, just pass on the problem to the
            // next handler.
            return Promise.reject(result);
          });
      })
      .then(() => {
        this.isDoneLoadingSubject$.next(true);

        // Check for the strings 'undefined' and 'null' just to be sure. Our current
        // login(...) should never have this, but in case someone ever calls
        // initImplicitFlow(undefined | null) this could happen.
        if (this.oauthService.state && this.oauthService.state !== 'undefined' && this.oauthService.state !== 'null') {
          let stateUrl = this.oauthService.state;
          if (stateUrl.startsWith('/') === false) {
            stateUrl = decodeURIComponent(stateUrl);
          }
          console.log(`There was state of ${this.oauthService.state}, so we are sending you to: ${stateUrl}`);
          this.router.navigateByUrl(stateUrl);
        }
      })
      .catch(() => { this.isDoneLoadingSubject$.next(true); });*/
  }

  public login(targetUrl?: string) {
    // Note: before version 9.1.0 of the library you needed to
    // call encodeURIComponent on the argument to the method.
    const currentUrl = window.location.href;
    console.log('[AuthService.login] Initiating login flow...');
    console.log('[AuthService.login] Current URL:', currentUrl);
    console.log('[AuthService.login] Target URL:', targetUrl || this.router.url);
    console.log('[AuthService.login] OAuth config issuer:', this.oauthService.issuer);
    console.log('[AuthService.login] OAuth config redirectUri:', (this.oauthService as any).redirectUri);

    // Ensure discovery document is loaded before initiating login flow
    // This is required for PKCE code_challenge generation
    if (!this.oauthService.discoveryDocumentLoaded) {
      console.log('[AuthService.login] Discovery document not loaded, loading now...');
      this.oauthService.loadDiscoveryDocument().then(() => {
        console.log('[AuthService.login] Discovery document loaded, starting login flow');
        this.oauthService.initLoginFlow(targetUrl || this.router.url);
      }).catch(err => {
        console.error('[AuthService.login] Failed to load discovery document:', err);
      });
    } else {
      console.log('[AuthService.login] Discovery document already loaded, starting login flow');
      this.oauthService.initLoginFlow(targetUrl || this.router.url);
    }
  }

  public logout() {
    // 1) Wipe everything this origin persisted: sessionStorage, all localStorage
    //    (tenant-prefixed OAuth keys AND any unprefixed app caches), so no user or
    //    tenant data survives on this subdomain.
    try { sessionStorage.clear(); } catch { /* ignore */ }
    try { localStorage.clear(); } catch { /* ignore */ }
    try { this.oauthService.logOut(); } catch { /* ignore */ }
  }
  //public refresh() { this.oauthService.silentRefresh(); }
  public hasValidToken() { return this.oauthService.hasValidAccessToken(); }

  // These normally won't be exposed from a service like this, but
  // for debugging it makes sense.
  public get accessToken() { return this.oauthService.getAccessToken(); }
  public get refreshToken() { return this.oauthService.getRefreshToken(); }
  public get identityClaims() { return this.oauthService.getIdentityClaims(); }
  public get idToken() { return this.oauthService.getIdToken(); }
  public get logoutUrl() { return this.oauthService.logoutUrl; }

  // identityClaims is null until the OIDC user profile finishes loading, so every accessor
  // must be null-safe (previously `identityClaims['orgId']` threw and broke consumers on init).
  private claim(name: string): string { return (this.identityClaims as any)?.[name] ?? ''; }
  get userId(): string { return this.claim('sub') || '-'; }
  get orgId(): string { return this.claim('orgId'); }
  get email(): string { return this.claim('email') || '-'; }
  get mobile(): string { return this.claim('mobile') || '-'; }
  get username(): string { return this.claim('preferred_username') || '--'; }
}
