import {Injectable} from "@angular/core";
import {ActivatedRoute, Router} from "@angular/router";
import {BehaviorSubject, Observable} from "rxjs";
import {AppSetupService} from "@app-global";

export type WizardStepKey = 'config' | 'branch' | 'precheck' | 'seed' | 'finalize';
export type WizardStepStatus = 'pending' | 'completed' | 'skipped';

export interface WizardStep {
    key: WizardStepKey;
    title: string;
    description: string;
    icon: string;
    optional: boolean;
}

export interface WizardState {
    currentStep: WizardStepKey;
    status: Record<WizardStepKey, WizardStepStatus>;
    isCompleted: boolean;
    orgConfig: OrgConfigData | null;
    branchId: string | null;
    seedConfig: {
        queuedAt: string | null;
        applyDemoSeed?: boolean;
    };
}

export interface OrgConfigData {
    languageId?: number;
    currencyId?: number;
    timeZone?: string;
    ofcStartTime?: string;
    ofcEndTime?: string;
    startWeekDay?: number;
    fyStartDay?: number;
    fyStartMonth?: number;
    dateFormat?: string;
    dateSeparator?: string;
    languageName?: string;
    currencyName?: string;
}

export const WIZARD_STEPS: ReadonlyArray<WizardStep> = [
    {key: 'config', title: 'Organization Configuration', description: 'Language, currency, timezone and calendar', icon: 'fa-cog', optional: false},
    {key: 'branch', title: 'Branch', description: 'Choose the branch to initialise', icon: 'fa-building', optional: false},
    {key: 'precheck', title: 'Pre-flight Check', description: 'Verify environment readiness before seeding', icon: 'fa-clipboard', optional: false},
    {key: 'seed', title: 'Seed Data', description: 'Queue master and demo seed data', icon: 'fa-database', optional: true},
    {key: 'finalize', title: 'Finalize', description: 'Review and launch the application', icon: 'fa-check-circle', optional: false}
];

const STORAGE_PREFIX = 'org-setup-wizard:';

@Injectable()
export class OrgWizardService {
    readonly steps = WIZARD_STEPS;

    private readonly stateSubject: BehaviorSubject<WizardState>;
    readonly state$: Observable<WizardState>;

    constructor(private setupService: AppSetupService, private router: Router) {
        this.stateSubject = new BehaviorSubject<WizardState>(this.restore() ?? this.initialState());
        this.state$ = this.stateSubject.asObservable();
    }

    get state(): WizardState { return this.stateSubject.value; }

    getStep(key: WizardStepKey): WizardStep { return this.steps.find(s => s.key === key)!; }
    indexOf(key: WizardStepKey): number { return this.steps.findIndex(s => s.key === key); }

    isDone(key: WizardStepKey): boolean { return this.state.status[key] !== 'pending'; }

    /** A step is reachable once every step before it is completed or skipped. */
    isAccessible(key: WizardStepKey): boolean {
        return this.steps.slice(0, this.indexOf(key)).every(s => this.isDone(s.key));
    }

    /** The furthest step the user is allowed to land on. */
    get firstOpenStep(): WizardStepKey {
        return (this.steps.find(s => !this.isDone(s.key)) ?? this.steps[this.steps.length - 1]).key;
    }

    get progressPercentage(): number {
        const done = this.steps.filter(s => this.isDone(s.key)).length;
        return Math.round((done / this.steps.length) * 100);
    }

    nextOf(key: WizardStepKey): WizardStepKey | null { return this.steps[this.indexOf(key) + 1]?.key ?? null; }
    previousOf(key: WizardStepKey): WizardStepKey | null { return this.steps[this.indexOf(key) - 1]?.key ?? null; }

    setCurrent(key: WizardStepKey) {
        if (this.state.currentStep !== key) { this.patch({currentStep: key}); }
    }

    complete(key: WizardStepKey, patch: Partial<WizardState> = {}) { this.markStep(key, 'completed', patch); }
    skip(key: WizardStepKey, patch: Partial<WizardState> = {}) { this.markStep(key, 'skipped', patch); }

    markFinished() {
        this.markStep('finalize', 'completed', {isCompleted: true});
        this.clearStorage();
    }

    /** Navigates to a sibling step. `from` is the ActivatedRoute of a step view, or of the layout when `fromLayout`. */
    goTo(key: WizardStepKey, from: ActivatedRoute, fromLayout = false) {
        if (!this.isAccessible(key)) {
            console.warn(`Attempted to navigate to inaccessible step: ${key}`);
            return Promise.resolve(false);
        }
        return this.router.navigate([fromLayout ? key : `../${key}`], {relativeTo: from});
    }

    goNext(current: WizardStepKey, from: ActivatedRoute) {
        const next = this.nextOf(current);
        return next ? this.goTo(next, from) : Promise.resolve(false);
    }

    goPrevious(current: WizardStepKey, from: ActivatedRoute) {
        const prev = this.previousOf(current);
        return prev ? this.goTo(prev, from) : Promise.resolve(false);
    }

    /** Resets the wizard state to initial values and clears storage. */
    reset() {
        this.stateSubject.next(this.initialState());
        this.clearStorage();
    }

    /** Gets the list of completed steps for progress display. */
    getCompletedSteps(): WizardStepKey[] {
        return this.steps.filter(s => this.isDone(s.key)).map(s => s.key);
    }

    /** Gets the number of steps that can be skipped. */
    getSkippableSteps(): WizardStepKey[] {
        return this.steps.filter(s => s.optional && !this.isDone(s.key)).map(s => s.key);
    }

    /** Validates that all required steps are completed. */
    validateRequiredSteps(): boolean {
        return this.steps
            .filter(s => !s.optional)
            .every(s => this.isDone(s.key));
    }

    /** Gets the next required step that is not completed. */
    getNextRequiredStep(): WizardStepKey | null {
        return this.steps.find(s => !s.optional && !this.isDone(s.key))?.key ?? null;
    }

    private markStep(key: WizardStepKey, status: WizardStepStatus, patch: Partial<WizardState>) {
        this.patch({...patch, status: {...(patch.status ?? this.state.status), [key]: status}});
    }

    private patch(patch: Partial<WizardState>) {
        const next = {...this.state, ...patch};
        this.stateSubject.next(next);
        this.persist(next);
    }

    private initialState(): WizardState {
        const status = {} as Record<WizardStepKey, WizardStepStatus>;
        this.steps.forEach(s => status[s.key] = 'pending');
        return {
            currentStep: 'config',
            status,
            isCompleted: false,
            orgConfig: null,
            branchId: null,
            seedConfig: {queuedAt: null}
        };
    }

    // Progress is kept per org in sessionStorage so a refresh or back navigation inside
    // the same tab does not throw the user back to step 1.
    private get storageKey() { return STORAGE_PREFIX + (this.setupService.appSetup?.id ?? 'anonymous'); }

    private restore(): WizardState | null {
        try {
            const raw = sessionStorage.getItem(this.storageKey);
            if (!raw) { return null; }

            const saved = JSON.parse(raw) as WizardState;
            const base = this.initialState();

            // Validate and merge state
            const restored: WizardState = {
                ...base,
                ...saved,
                status: {...base.status, ...saved.status},
                seedConfig: {
                    queuedAt: saved.seedConfig?.queuedAt ?? null,
                    applyDemoSeed: saved.seedConfig?.applyDemoSeed ?? false
                },
                orgConfig: saved.orgConfig ?? null,
                branchId: saved.branchId ?? null
            };

            // If wizard was marked as completed, don't restore it
            if (restored.isCompleted) {
                this.clearStorage();
                return null;
            }

            return restored;
        } catch (err) {
            console.warn('Failed to restore wizard state:', err);
            this.clearStorage();
            return null;
        }
    }

    private persist(state: WizardState) {
        try { sessionStorage.setItem(this.storageKey, JSON.stringify(state)); } catch { /* storage unavailable */ }
    }

    private clearStorage() {
        try { sessionStorage.removeItem(this.storageKey); } catch { /* storage unavailable */ }
    }
}
