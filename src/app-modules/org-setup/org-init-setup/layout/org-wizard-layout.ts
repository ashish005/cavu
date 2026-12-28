import {Component, DestroyRef, ElementRef, TemplateRef, ViewChild, ViewEncapsulation, inject} from "@angular/core";
import {takeUntilDestroyed} from "@angular/core/rxjs-interop";
import {AppSetupService} from "@app-global";
import {OrgWizardService, WizardState, WizardStep, WizardStepKey} from "../services/org-wizard.service";

@Component({selector:'st-org-wizard-layout',
    standalone: false,
    templateUrl: "./templates/org-wizard-layout.html",
    encapsulation: ViewEncapsulation.None
})
export class OrgWizardLayout {
    @ViewChild('actionTemplate', { static: true }) public actionTemplate: TemplateRef<any>;
    @ViewChild('pageTitleTemplate', { static: true }) public pageTitleTemplate: TemplateRef<any>;

    wizardState: WizardState;

    /** Steps mounted at least once — kept alive (hidden) so form state survives collapse. */
    visitedSteps: WizardStepKey[] = [];

    constructor(
        public wizardService: OrgWizardService,
        public setupService: AppSetupService,
        private host: ElementRef<HTMLElement>
    ) {
        this.wizardService.state$
            .pipe(takeUntilDestroyed(inject(DestroyRef)))
            .subscribe(state => {
                this.wizardState = state;
                this.markVisited(state.currentStep);
            });
    }

    get steps() { return this.wizardService.steps; }
    get progressPercentage(): number { return this.wizardService.progressPercentage; }
    get doneCount(): number { return this.steps.filter(s => this.wizardService.isDone(s.key)).length; }
    get currentIndex(): number { return this.wizardService.indexOf(this.wizardState.currentStep); }
    get currentStep(): WizardStep { return this.wizardService.getStep(this.wizardState.currentStep); }

    isStepOpen(key: WizardStepKey): boolean { return this.wizardState.currentStep === key; }
    hasVisited(key: WizardStepKey): boolean { return this.visitedSteps.includes(key); }

    toggleStep(key: WizardStepKey) {
        if (this.wizardState.isCompleted) { return; }
        const step = this.steps.find(s => s.key === key)!;
        if (this.getStepClass(step) === 'disabled') { return; }
        this.markVisited(key);
        this.wizardService.goTo(key);
    }

    private markVisited(key: WizardStepKey) {
        if (!this.visitedSteps.includes(key)) { this.visitedSteps = [...this.visitedSteps, key]; }
    }

    getStepClass(step: WizardStep): string {
        if (step.key === this.wizardState.currentStep) return 'current';
        const status = this.wizardState.status[step.key];
        if (status === 'completed') return 'completed';
        if (status === 'skipped') return 'skipped';
        return this.wizardService.isAccessible(step.key) ? 'accessible' : 'disabled';
    }

    goPrevious() {
        const prev = this.wizardService.previousOf(this.wizardState.currentStep);
        if (prev) { this.toggleStep(prev); }
    }

    canGoPrevious(): boolean {
        return !this.wizardState.isCompleted && this.currentIndex > 0;
    }

    /** Footer CTA label — mirrors the active step's own primary action. */
    get nextLabel(): string {
        return this.wizardState?.currentStep === 'finalize' ? 'Launch' : 'Next';
    }

    /**
     * Advances via the active step's own primary button so its validation runs.
     * Falls back to a plain step advance when the step exposes no action.
     */
    advanceActiveStep() {
        if (!this.wizardState || this.wizardState.isCompleted) { return; }
        const body = this.host.nativeElement.querySelector('.wiz-step.open .wiz-step-body');
        const btn = body?.querySelector<HTMLElement>(
            'button.btn-primary:not(:disabled), button.btn-success:not(:disabled), .fz-launch:not(:disabled)'
        );
        if (btn && btn.offsetParent !== null) {
            btn.click();
        } else {
            this.wizardService.goNext(this.wizardState.currentStep);
        }
    }

    /** Status pill variant for the expandable step header (finalize fz-pill styles). */
    stepPillClass(step: WizardStep): string {
        switch (this.getStepClass(step)) {
            case 'completed': return 'fz-pill-done';
            case 'skipped': return 'fz-pill-skip';
            case 'disabled': return 'fz-pill-lock';
            default: return 'fz-pill-pending';
        }
    }

    /** Icon chip tint matching the step state. */
    stepIconClass(step: WizardStep): string {
        switch (this.getStepClass(step)) {
            case 'completed': return 'fz-row-icon-done';
            case 'skipped': return 'fz-row-icon-warn';
            case 'disabled': return 'fz-row-icon-lock';
            default: return '';
        }
    }

    /** Status glyph for the readiness checklist row. */
    statusIcon(step: WizardStep): string {
        const status = this.wizardState.status[step.key];
        if (status === 'completed') { return 'fa-check'; }
        if (status === 'skipped') { return 'fa-forward'; }
        if (step.key === this.wizardState.currentStep) { return 'fa-location-arrow'; }
        return this.wizardService.isAccessible(step.key) ? 'fa-arrow-right' : 'fa-lock';
    }

    /** Short status chip text for the readiness checklist row. */
    statusLabel(step: WizardStep): string {
        const status = this.wizardState.status[step.key];
        if (status === 'completed') { return 'Done'; }
        if (status === 'skipped') { return 'Skipped'; }
        if (step.key === this.wizardState.currentStep) {
            return step.key === 'finalize' ? 'Final step' : 'In progress';
        }
        return this.wizardService.isAccessible(step.key) ? 'Up next' : 'Locked';
    }

    trackByKey = (_: number, step: WizardStep) => step.key;
}
