import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { skip } from 'rxjs/operators';
import { TableComponent, PaginationComponent } from '@app-global';
import { AiStudioService, StudioEntity, Thread, Agent, Appt } from '../ai-studio.service';
import { StudioRowActionsCell } from '../entities/grid-cells/studio-entity-grid-cell.component';

type Win = 7 | 14 | 30;

/** Command Center — spec: context header, 4 KPI cards, dual-line velocity chart, handoff triage, priority records. */
@Component({
  selector: 'app-command-center',
  standalone: true,
  imports: [CommonModule, TableComponent, PaginationComponent],
  template: `
  <div class="cc">
    <div class="loading" *ngIf="loading">Loading command center…</div>
    <!-- A: header -->
    <div class="cc-head">
      <div>
        <h1>{{ headerTitle }}</h1>
        <p class="sub">{{ headerSub }}</p>
      </div>
      <span class="aud">{{ audience }}</span>
    </div>

    <!-- B: KPI strip -->
    <div class="kpis">
      <div class="kpi">
        <div class="k-top"><span class="k-label">Records Discovered ({{ win }}d)</span></div>
        <div class="k-value">{{ discovered }}</div>
      </div>
      <div class="kpi"><div class="k-top"><span class="k-label">Evidence-Verified Qualified</span></div>
        <div class="k-value">{{ qualified }}</div><div class="k-sub ok">{{ yieldPct }}% yield</div></div>
      <div class="kpi"><div class="k-top"><span class="k-label">AI Agent Executions (24h)</span></div>
        <div class="k-value">{{ kpis.agentExec24h ?? 0 }}</div><div class="k-sub">{{ kpis.agentsActive ?? 0 }}/{{ kpis.agentsTotal ?? 0 }} active</div></div>
      <div class="kpi"><div class="k-top"><span class="k-label">Human Handoffs Pending</span></div>
        <div class="k-value">{{ handoffs }}</div>
        <div class="k-sub" [class.warn]="handoffs>0" [class.ok]="handoffs===0">{{ handoffs>0?'Needs review':'All clear' }}</div></div>
    </div>

    <!-- C: chart + handoffs -->
    <div class="split">
      <section class="card">
        <div class="ch-head">
          <div><h3>Discovery &amp; Qualification Velocity</h3><p class="muted">Multi-source intake vs. evidence-verified outcomes</p></div>
          <div class="legend"><span class="dot slate"></span>Discovered <span class="dot blue"></span>Qualified</div>
          <div class="seg">
            <button *ngFor="let w of windows" class="seg-btn" [class.on]="win===w" (click)="setWin(w)">{{ w }}d</button>
          </div>
        </div>
        <svg viewBox="0 0 680 200" class="chart" (mouseleave)="hover=-1">
          <g *ngFor="let g of gridY"><line [attr.x1]="30" [attr.x2]="670" [attr.y1]="g.y" [attr.y2]="g.y" stroke="#eef2f7"/><text x="4" [attr.y]="g.y+4" font-size="9" fill="#94a3b8">{{ g.v }}</text></g>
          <path [attr.d]="pathD0" fill="none" stroke="#94A3B8" stroke-width="2"/>
          <path [attr.d]="pathD1" fill="none" stroke="#2563EB" stroke-width="2"/>
          <g *ngFor="let p of points; let i=index">
            <rect [attr.x]="p.x-14" y="10" width="28" height="180" fill="transparent" (mouseenter)="hover=i"/>
            <circle *ngIf="hover===i" [attr.cx]="p.x" [attr.cy]="p.y0" r="4" fill="#94A3B8"/>
            <circle *ngIf="hover===i" [attr.cx]="p.x" [attr.cy]="p.y1" r="4" fill="#2563EB"/>
          </g>
        </svg>
        <div class="readout" *ngIf="hover>=0 && hoverPoint">
          <span>{{ hoverPoint.label }}</span>
          <span>Discovered: {{ hoverPoint.d }} · Qualified: {{ hoverPoint.q }} ({{ hoverPoint.pct }}%)</span>
        </div>
      </section>

      <section class="card">
        <div class="ch-head"><h3>Conversations &amp; Handoffs</h3><a class="lnk" (click)="go('inbox')">Open Inbox →</a></div>
        <div class="q-item" *ngFor="let t of topThreads">
          <div class="q-top"><b>{{ entityName(t.entityId) || t.subject }}</b>
            <span class="badge" [class.warn]="mode(t)==='Human Handoff Required'" [class.info]="mode(t)==='Human Active'" [class.ok]="mode(t)==='AI Autonomous'">{{ mode(t) }}</span></div>
          <div class="muted">{{ t.contactName || 'Contact' }} · {{ t.channel }} · {{ t.lastActivityAt || t.createdAt | date:'MMM d, h:mm a' }}</div>
          <div class="q-acts">
            <button class="mini" (click)="openThread(t)">{{ mode(t)==='Human Handoff Required' ? 'Take Over' : 'View Thread' }} →</button>
            <button class="mini" (click)="inspect(t.entityId)">Inspect Evidence</button>
          </div>
        </div>
        <p class="muted" *ngIf="!topThreads.length">No conversations yet.</p>
      </section>
    </div>
    <!-- E: agent activity + upcoming appointments -->
    <div class="split">
      <section class="card">
        <div class="ch-head"><h3>AI Agent Activity</h3><a class="lnk" (click)="go('agents')">Manage Agents →</a></div>
        <org-grid [data]="agents" [options]="agentsGrid"></org-grid>
        <p class="muted" *ngIf="!agents.length">No AI agents provisioned yet.</p>
      </section>

      <section class="card">
        <div class="ch-head"><h3>Upcoming Appointments</h3><a class="lnk" (click)="go('schedules')">View Schedule →</a></div>
        <org-grid [data]="appointments" [options]="apptGrid" [isLoading]="apptLoading"></org-grid>
        <org-grid-pagination [page]="apptPage" [count]="apptTotal" [perPage]="apptPageSize" [loading]="apptLoading" (cb)="onApptPage($event)"></org-grid-pagination>
        <p class="muted" *ngIf="!appointments.length">No appointments scheduled.</p>
      </section>
    </div>
  </div>`})
export class CommandCenterComponent implements OnInit {
  studio = inject(AiStudioService); router = inject(Router); route = inject(ActivatedRoute);
  kpis: any = { total: 0, qualified: 0, avgScore: 0, pendingBookings: 0, runs7d: 0 };
  threads: Thread[] = []; entities: StudioEntity[] = [];
  loading = false;
  win: Win = 14; readonly windows: Win[] = [7,14,30]; hover = -1;

  get ws() { return this.studio.workspace; }
  get isBiz() { return this.ws?.key === 'business-workspace'; }
  get headerTitle() { return this.isBiz ? `${this.studio.industry?.label ?? 'Industry'} Overview` : `${this.ws?.label ?? 'Workspace'} Overview`; }
  get headerSub() { return this.isBiz ? `Managing ${this.studio.industry?.label?.toLowerCase() ?? 'vertical'} discovery, qualification, and opportunity pipelines.` : (this.ws?.description ?? ''); }
  get audience() { return this.ws?.key === 'platform-admin' ? 'Platform Administrators' : this.ws?.key === 'agency-operations' ? 'Agency Teams' : 'Revenue & Growth Teams'; }

  // KPI computations
  discovered = 0; qualified = 0; yieldPct = 0; handoffs = 0;
  topThreads: Thread[] = [];
  agents: Agent[] = []; appointments: Appt[] = [];

  agentsGrid: any = {
    header: { title: 'AI Agent Activity', desc: null, add: false, refresh: false, edit: false, delete: false },
    total: 0, hasNext: false, hasPrevious: false, isOrderable: false,
    columnDefs: [
      { field: 'name', headerName: 'Agent' },
      { field: 'purpose', headerName: 'Purpose' },
      { field: 'status', headerName: 'Status' },
      { field: 'createdAt', headerName: 'Provisioned', cellFn: (a: Agent) => new Date(a.createdAt).toLocaleDateString() },
    ],
  };

  // appointments — server-paged
  apptPage = 1; apptPageSize = 10; apptTotal = 0; apptLoading = false;
  apptGrid: any = {
    header: { title: 'Upcoming Appointments', desc: null, add: false, refresh: false, edit: false, delete: false },
    total: 0, hasNext: false, hasPrevious: false, isOrderable: false,
    columnDefs: [
      { field: 'entityId', headerName: 'Entity', cellFn: (a: Appt) => this.entityName(a.entityId) || '—' },
      { field: 'startUtc', headerName: 'Starts', cellFn: (a: Appt) => new Date(a.startUtc).toLocaleString() },
      { field: 'durationMinutes', headerName: 'Mins' },
      { field: 'status', headerName: 'Status' },
      { field: 'id', headerName: '', cellTemplate: StudioRowActionsCell, actions: [
        { label: 'Confirm', run: (a: Appt) => this.confirmAppt(a.id) },
        { label: 'Cancel', class: 'danger', run: (a: Appt) => this.cancelAppt(a.id), when: (a: Appt) => a.status !== 'cancelled' },
      ] },
    ],
  };

  private rebuild() {
    const d = Date.now() - this.win * 864e5;
    const wr = [];// this.runs.filter(r => new Date(r.ranAt).getTime() > d);
    this.discovered = wr.reduce((s, r) => s + r.results, 0);
    this.qualified = wr.reduce((s, r) => s + (r.qualifiedCount ?? Math.round(r.results * 0.6)), 0);
    this.yieldPct = this.discovered ? Math.round((this.qualified / this.discovered) * 100) : 0;
    const handoffThreads = this.threads.filter(t => this.mode(t) === 'Human Handoff Required').length;
    this.handoffs = handoffThreads || (this.kpis.handoffsPending ?? 0);
    this.topThreads = [...this.threads].sort((a, b) => (b.lastActivityAt ?? b.createdAt).localeCompare(a.lastActivityAt ?? a.createdAt));
    this.rebuildSeries();
  }
  setWin(w: Win) { this.win = w; this.hover = -1; this.rebuild(); }

  // chart data — cached, rebuilt only when runs/window change
  series: { label: string; d: number; q: number }[] = [];
  points: { x: number; y0: number; y1: number; label: string; d: number; q: number; pct: number }[] = [];
  gridY: { v: number; y: number }[] = [];
  pathD0 = ''; pathD1 = '';
  maxV = 1;
  private rebuildSeries() {
    const days = this.win; const out: { label: string; d: number; q: number }[] = [];
    // for (let i = days - 1; i >= 0; i--) {
    //   const dt = new Date(); dt.setDate(dt.getDate() - i); const key = dt.toISOString().slice(0, 10);
    //   const rs = this.runs.filter(r => r.ranAt.slice(0, 10) === key);
    //   out.push({
    //     label: dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    //     d: rs.reduce((s, r) => s + r.results, 0),
    //     q: rs.reduce((s, r) => s + (r.qualifiedCount ?? Math.round(r.results * 0.6)), 0)
    //   });
    // }
    this.series = out;
    this.maxV = Math.max(...out.flatMap(s => [s.d, s.q]), 1);
    this.points = out.map((s, i) => ({
      x: 30 + (i / Math.max(out.length - 1, 1)) * 640,
      y0: 190 - (s.d / this.maxV) * 170, y1: 190 - (s.q / this.maxV) * 170, label: s.label, d: s.d, q: s.q,
      pct: s.d ? Math.round((s.q / s.d) * 100) : 0,
    }));
    this.gridY = [0, 60, 120, 180, 240].map(v => ({ v, y: 190 - (v / Math.max(this.maxV, 240)) * 170 }));
    this.pathD0 = this.mkPath('y0'); this.pathD1 = this.mkPath('y1');
  }
  private mkPath(key: 'y0' | 'y1') {
    const pts = this.points; if (!pts.length) return '';
    return pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p[key]}`).join(' ');
  }
  get hoverPoint() { return this.hover >= 0 ? this.points[this.hover] : null; }
  mode(t: Thread) { return t.handlingMode ?? (t.status === 'open' ? 'AI Autonomous' : 'Human Handoff Required'); }
  entityName(id?: string) { return this.entities.find(e => e.id === id)?.name ?? ''; }
  go(path: string) { const ws = this.ws?.key ?? 'business-growth'; this.router.navigate([ws, path], { relativeTo: this.route.parent }); }
  openThread(t: Thread) { this.studio.pendingThreadId = t.id; this.go('inbox'); }
  inspect(id?: string) { if (id) { this.studio.pendingEntityId = id; this.go('entities'); } }


  loadAppointments() {
    this.apptLoading = true;
    this.studio.listAppointments(this.apptPage, this.apptPageSize).subscribe({
      next: p => { this.appointments = p.items; this.apptTotal = p.totalCount; this.apptGrid.total = p.totalCount; this.apptLoading = false; },
      error: () => this.apptLoading = false,
    });
  }
  onApptPage(e: { skip: number; take: number }) {
    this.apptPageSize = e.take; this.apptPage = Math.floor(e.skip / e.take) + 1; this.loadAppointments();
  }
  confirmAppt(id: string) { this.studio.confirmAppointment(id).subscribe({ next: () => this.loadAppointments(), error: () => {} }); }
  cancelAppt(id: string) { this.studio.cancelAppointment(id).subscribe({ next: () => this.loadAppointments(), error: () => {} }); }

  loadPriority() {
    this.studio.listEntitiesPaged(undefined, 1, 8).subscribe({ error: () => {} });
  }

  ngOnInit() {
    this.loading = true;
    this.studio.kpis$.subscribe(k => { this.kpis = k; this.rebuild(); });
    this.studio.entities$.subscribe(e => { this.entities = e; this.rebuild(); });
    //this.studio.runs$.subscribe(r => { this.runs = r; this.rebuild(); });
    this.studio.agents$.subscribe(a => this.agents = a);
    this.studio.listThreads().subscribe({ next: p => { this.threads = p.items; this.rebuild(); this.loading = false; }, error: () => this.loading = false });
    // paged sections are their own queries, so reload them whenever the studio collections
    // are refreshed (covers first-run auto-seeding that resolves after this screen mounts).
    this.studio.reloaded$.pipe(skip(1)).subscribe(() => { this.loadPriority(); this.loadAppointments(); });
    this.loadPriority(); this.loadAppointments();
  }
}
