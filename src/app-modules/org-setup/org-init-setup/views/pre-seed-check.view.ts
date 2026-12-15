import {Component, OnDestroy, OnInit, TemplateRef, ViewChild, ViewEncapsulation} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {OrgWizardService} from "../services/org-wizard.service";
import {AppSetupService} from "@app-global";

export type PreSeedStepStatus = 'waiting' | 'checking' | 'fixing' | 'passed' | 'failed';
export type PreSeedTab = 'requirements' | 'recommendations';

export interface PreSeedMeta { label: string; value: string; }
export interface PreSeedSegment { text: string; code?: boolean; }

/** A diagnostic step in the pre-seed checklist. Status is simulated client-side. */
export interface PreSeedStep {
    id: string;
    title: string;
    icon: string;
    /** Segments of the requirement sentence; `code` segments render monospace. */
    requirement: PreSeedSegment[];
    meta: PreSeedMeta[];
    /** What the user can expect once this check passes. */
    next: string;
    /** Remediation offered when the check fails. */
    fixLabel?: string;
    fixNote?: string;
    logs: string[];
    paths: string[];
    versions: string;
    /** Simulated initial failure — cleared permanently once `remediate()` succeeds. */
    broken: boolean;
    fixed: boolean;
    status: PreSeedStepStatus;
}

/** Non-blocking tip shown under the Recommendations tab. */
export interface PreSeedRecommendation {
    id: string;
    title: string;
    summary: string;
    detail: string;
    icon: string;
    tone: 'info' | 'warn' | 'tip';
}

const REQUIREMENT_STEPS: ReadonlyArray<Omit<PreSeedStep, 'status' | 'fixed'>> = [
    {
        id: 'database',
        title: 'Database Connectivity',
        icon: 'fa-database',
        requirement: [
            {text: 'The application database must be reachable before any seed data is written.'}
        ],
        meta: [
            {label: 'Provider', value: 'PostgreSQL 16'},
            {label: 'Database', value: 'enricher_tms'},
            {label: 'Schema', value: 'tms'},
            {label: 'Latency', value: '12 ms'}
        ],
        next: 'The seeder will open a connection pool and verify schema-level permissions.',
        logs: [
            'INFO  Connecting to postgresql://db.internal:5432/enricher_tms',
            'INFO  TLS handshake completed (TLSv1.3)',
            'INFO  SELECT 1 → ok (12 ms)',
            'INFO  Current user has CREATE on schema "tms"'
        ],
        paths: ['src/apps/tms/tms.Infra/Persistence/AppDbContext.cs'],
        versions: 'Npgsql.EntityFrameworkCore.PostgreSQL 10.0.0 · EF Core 10.0.0',
        broken: false
    },
    {
        id: 'migrations',
        title: 'Database Migrations',
        icon: 'fa-level-up',
        requirement: [
            {text: 'All pending EF Core migrations must be applied to the '},
            {text: 'tms', code: true},
            {text: ' schema before seeding.'}
        ],
        meta: [
            {label: 'Applied', value: '14 / 17'},
            {label: 'Pending', value: '3 migrations'},
            {label: 'Last applied', value: '20261213122058_1_0_1'},
            {label: 'Pending since', value: '2 days ago'}
        ],
        next: 'Pending migrations are applied and the schema version is recorded for the seed run.',
        fixLabel: 'Apply pending migrations',
        fixNote: 'Runs `dotnet ef database update` against the configured connection string.',
        logs: [
            'INFO  Checking __EFMigrationsHistory in schema "tms"',
            'WARN  3 pending migrations detected:',
            '      · 20261214091200_AddOrgMembers',
            '      · 20261214101500_AddRentalIndexes',
            '      · 20261214110200_SeedLookupConstraints',
            'ERROR Migration "20261214091200_AddOrgMembers" is not applied'
        ],
        paths: ['src/apps/tms/tms.Migrations/Migrations/', 'src/shared/Shared.Infra/Persistence'],
        versions: 'dotnet-ef 10.0.0 · Npgsql 10.0.0',
        broken: true
    },
    {
        id: 'identity',
        title: 'Identity Provider',
        icon: 'fa-shield',
        requirement: [
            {text: 'The identity authority must be reachable so seeded users can authenticate.'}
        ],
        meta: [
            {label: 'Authority', value: 'https://identity.enricher.internal'},
            {label: 'Discovery', value: '.well-known/openid-configuration'},
            {label: 'Latency', value: '84 ms'}
        ],
        next: 'Token validation metadata is cached for the lifetime of the seed job.',
        logs: [
            'INFO  GET /.well-known/openid-configuration → 200',
            'INFO  JWKS endpoint reachable (3 signing keys)',
            'INFO  Issuer matches configured Authority'
        ],
        paths: ['src/shared/Shared.App/ScopeExtension.cs'],
        versions: 'Microsoft.AspNetCore.Authentication.JwtBearer 10.0.0',
        broken: false
    },
    {
        id: 'worker',
        title: 'Seed Worker',
        icon: 'fa-cogs',
        requirement: [
            {text: 'A background worker must be running to pick up the queued seed request.'}
        ],
        meta: [
            {label: 'Service', value: 'tms.Worker'},
            {label: 'Last heartbeat', value: '4 s ago'},
            {label: 'Queue depth', value: '0 pending'}
        ],
        next: 'The queued request is claimed with a lease; progress is reported back to this screen.',
        logs: [
            'INFO  Worker "tms-worker-01" heartbeat ok',
            'INFO  Scheduler + seed workers registered',
            'INFO  Tenant context initialized (system)'
        ],
        paths: ['src/apps/tms/tms.Worker/Program.cs', 'src/shared/Shared.Worker'],
        versions: '.NET 10.0.0 · Worker SDK 10.0.0',
        broken: false
    },
    {
        id: 'branch-config',
        title: 'Branch Configuration',
        icon: 'fa-sitemap',
        requirement: [
            {text: 'Organization configuration (language, currency, timezone) must be saved for the selected branch.'}
        ],
        meta: [
            {label: 'Branch', value: 'Head Office — Bengaluru'},
            {label: 'Timezone', value: 'Asia/Kolkata'},
            {label: 'Currency', value: 'INR (₹)'}
        ],
        next: 'Seed lookups are scoped to this branch and its country calendar.',
        logs: [
            'INFO  OrgConfig present for org 8f3c…-branch 21ab…',
            'INFO  Language=en, Currency=INR, TZ=Asia/Kolkata',
            'INFO  WorkCalendarProfile resolved (weekend Sat/Sun)'
        ],
        paths: ['src/app-modules/org-setup/org-init-setup/services/org-wizard.service.ts'],
        versions: 'Wizard state v1 · sessionStorage',
        broken: false
    }
];

const RECOMMENDATIONS: ReadonlyArray<PreSeedRecommendation> = [
    {
        id: 'demo-caution',
        title: 'Demo seed data',
        summary: 'Sample records are great for training, risky for production.',
        detail: 'Demo seed inserts realistic-looking users, bookings and transactions. Only enable it for pilot or training organizations — it cannot be cleanly removed afterwards.',
        icon: 'fa-flask',
        tone: 'warn'
    },
    {
        id: 'timezone',
        title: 'Timezone & DST',
        summary: 'Schedules fire in branch-local time, converted per occurrence.',
        detail: 'Recurrence anchors use the branch timezone (Asia/Kolkata here — no DST). If you later add branches in DST regions, ambiguous spring/fall times resolve to the first occurrence by default.',
        icon: 'fa-clock-o',
        tone: 'tip'
    },
    {
        id: 'backup',
        title: 'Take a backup first',
        summary: 'Seeding is additive — snapshot before applying demo data.',
        detail: 'Master seed is idempotent, but demo seed writes thousands of rows. A pre-seed snapshot lets you roll back cleanly if the data is not what you expected.',
        icon: 'fa-database',
        tone: 'info'
    },
    {
        id: 'notifications',
        title: 'Notification channels',
        summary: 'Seeded reminders need a working notification sink.',
        detail: 'Email/SMS/push actions resolve through the app notification service. Verify provider credentials before the first scheduled run, or notifications will dead-letter.',
        icon: 'fa-bell',
        tone: 'info'
    }
];

@Component({
    standalone: false,
    selector: 'pre-seed-check',
    templateUrl: './templates/pre-seed-check.html',
    encapsulation: ViewEncapsulation.None
})
export class PreSeedCheckView implements OnInit, OnDestroy {
    @ViewChild('pageTitleTemplate', { static: true }) public pageTitleTemplate: TemplateRef<any>;
    @ViewChild('actionTemplate', { static: true }) public actionTemplate: TemplateRef<any>;

    readonly requirements: PreSeedStep[] = REQUIREMENT_STEPS.map(s => ({...s, status: 'waiting', fixed: false}));
    readonly recommendations = RECOMMENDATIONS;

    activeTab: PreSeedTab = 'requirements';
    selectedId: string | null = null;
    techOpen = false;
    running = false;

    private runToken = 0;
    private destroyed = false;

    constructor(
        public wizardService: OrgWizardService,
        public setupService: AppSetupService,
        private route: ActivatedRoute
    ) {}

    get blockers(): number { return this.requirements.filter(s => s.status === 'failed').length; }
    get allPassed(): boolean { return this.requirements.every(s => s.status === 'passed'); }
    get selected(): PreSeedStep | null {
        return this.requirements.find(s => s.id === this.selectedId) ?? null;
    }
    get selectedRec(): PreSeedRecommendation | null {
        return this.recommendations.find(r => r.id === this.selectedId) ?? null;
    }
    get stepDone(): boolean { return this.wizardService.isDone('precheck'); }

    get branchName(): string {
        return this.setupService.appSetup?.getActiveBranchById(this.wizardService.state.branchId)?.name ?? 'selected branch';
    }

    ngOnInit() {
        this.selectedId = this.requirements[0].id;
        void this.runChecks(0);
    }

    ngOnDestroy() { this.destroyed = true; this.runToken++; }

    setTab(tab: PreSeedTab) { this.activeTab = tab; }

    selectStep(id: string) {
        this.selectedId = id;
        this.techOpen = false;
    }

    /** Status icon class per step state. */
    iconFor(status: PreSeedStepStatus): string {
        switch (status) {
            case 'passed': return 'fa-check-circle';
            case 'failed': return 'fa-times-circle';
            case 'checking': return 'fa-circle-o-notch fa-spin';
            case 'fixing': return 'fa-cog fa-spin';
            default: return 'fa-circle-o';
        }
    }

    /** "Waiting for X" subtitle while blocked by an earlier failed step. */
    subtitleFor(step: PreSeedStep, index: number): string {
        switch (step.status) {
            case 'passed': return 'Ready';
            case 'failed': return 'Action required';
            case 'checking': return 'Checking…';
            case 'fixing': return 'Applying fix…';
            default: {
                const blocker = this.requirements.slice(0, index).find(s => s.status !== 'passed');
                return blocker ? `Waiting for ${blocker.title}` : 'Waiting for tooling';
            }
        }
    }

    canSelect(step: PreSeedStep): boolean { return step.status !== 'waiting'; }

    async remediate(step: PreSeedStep) {
        if (!step.fixLabel || this.running || step.status !== 'failed') { return; }
        const token = ++this.runToken;
        this.running = true;
        step.status = 'fixing';
        await this.sleep(1600);
        if (this.destroyed || token !== this.runToken) { return; }
        step.fixed = true;
        step.broken = false;
        step.status = 'passed';
        await this.runChecks(this.requirements.indexOf(step) + 1, token);
    }

    async recheck() {
        const token = ++this.runToken;
        this.running = true;
        this.requirements.forEach(s => { s.status = 'waiting'; });
        await this.sleep(250);
        if (this.destroyed || token !== this.runToken) { return; }
        await this.runChecks(0, token);
    }

    continue() {
        if (!this.allPassed || this.stepDone) { return; }
        this.wizardService.complete('precheck');
        this.wizardService.goNext('precheck', this.route);
    }

    /**
     * Runs checks sequentially — a step only evaluates once every earlier
     * requirement has passed (later steps stay 'waiting'). Stops at the first
     * failure so downstream steps remain blocked.
     */
    private async runChecks(fromIndex: number, token?: number) {
        const runId = token ?? ++this.runToken;
        this.running = true;
        try {
            for (let i = fromIndex; i < this.requirements.length; i++) {
                const step = this.requirements[i];
                if (step.status === 'passed') { continue; }

                // Wait for earlier steps to pass (recheck/re-remediate resume path).
                while (this.requirements.slice(0, i).some(s => s.status !== 'passed')) {
                    if (this.destroyed || runId !== this.runToken) { return; }
                    await this.sleep(200);
                }
                if (this.destroyed || runId !== this.runToken) { return; }

                step.status = 'checking';
                await this.sleep(650 + Math.random() * 450);
                if (this.destroyed || runId !== this.runToken) { return; }

                const ok = !(step.broken && !step.fixed);
                step.status = ok ? 'passed' : 'failed';
                if (!ok) { break; }
            }
        } finally {
            if (runId === this.runToken) { this.running = false; }
        }
        this.ensureSelection();
    }

    /** Keep the detail panel pointed at something actionable. */
    private ensureSelection() {
        if (this.activeTab !== 'requirements') { return; }
        const current = this.selected;
        if (current && current.status !== 'waiting') { return; }
        const next = this.requirements.find(s => s.status !== 'passed') ?? this.requirements[0];
        this.selectedId = next.id;
    }

    private sleep(ms: number) { return new Promise<void>(r => setTimeout(r, ms)); }
}
