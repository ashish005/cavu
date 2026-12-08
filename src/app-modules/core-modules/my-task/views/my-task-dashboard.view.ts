import {Component, OnInit} from "@angular/core";
import {ActivatedRoute, Router} from "@angular/router";
import {MyTaskService} from "../services/my-task.service";
import {MyTask, MyTaskQueryOptions} from "../domains/my-task.serializer";

@Component({
  standalone: false,
  templateUrl: './templates/my-task-dashboard.html',
  styles: [`
    .taskdash { padding: 18px 22px 30px; }
    .taskdash-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; flex-wrap: wrap; margin-bottom: 18px; }
    .taskdash-head h3 { margin: 0; font-size: 22px; font-weight: 700; color: var(--st-text, #1e293b); }
    .taskdash-head p { margin: 4px 0 0; color: var(--st-muted, #64748b); font-size: 13px; }
    .dash-links { display: flex; gap: 8px; flex-wrap: wrap; }
    .dash-link {
      display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; font-weight: 600;
      padding: 7px 14px; border-radius: 8px; border: 1px solid var(--st-border, #e2e8f0);
      background: var(--st-card, #fff); color: #334155; text-decoration: none;
    }
    .dash-link:hover { border-color: #93c5fd; color: #1d4ed8; }
    .stat-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 12px; margin-bottom: 20px; }
    .stat-card {
      background: var(--st-card, #fff); border: 1px solid var(--st-border, #e2e8f0);
      border-radius: 12px; padding: 16px 18px; display: flex; align-items: center; gap: 14px;
    }
    .stat-icon { width: 42px; height: 42px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 17px; flex-shrink: 0; }
    .ic-blue { background: #eff6ff; color: #2563eb; }
    .ic-green { background: #ecfdf5; color: #059669; }
    .ic-amber { background: #fffbeb; color: #d97706; }
    .ic-red { background: #fef2f2; color: #dc2626; }
    .stat-num { font-size: 24px; font-weight: 700; color: var(--st-text, #1e293b); line-height: 1.1; }
    .stat-label { font-size: 11.5px; font-weight: 600; text-transform: uppercase; letter-spacing: .4px; color: var(--st-muted, #64748b); }
    .dash-cols { display: grid; grid-template-columns: 1.4fr 1fr; gap: 14px; align-items: start; }
    .panel { background: var(--st-card, #fff); border: 1px solid var(--st-border, #e2e8f0); border-radius: 12px; padding: 16px 18px; }
    .panel-title { font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: .5px; color: var(--st-muted, #64748b); margin-bottom: 12px; }
    .task-row { display: flex; align-items: center; gap: 12px; padding: 10px 8px; border-radius: 8px; border-bottom: 1px solid #f1f5f9; }
    .task-row:last-child { border-bottom: none; }
    .task-row:hover { background: #f8fafc; }
    .task-name { flex: 1; min-width: 0; }
    .task-name b { display: block; font-size: 13.5px; font-weight: 600; color: var(--st-text, #1e293b); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .task-name small { font-size: 12px; color: var(--st-muted, #94a3b8); }
    .task-due { font-size: 12px; font-weight: 600; white-space: nowrap; }
    .due-ok { color: #059669; }
    .due-soon { color: #d97706; }
    .due-late { color: #dc2626; }
    .status-chip { font-size: 11px; font-weight: 600; padding: 2px 10px; border-radius: 10px; background: #eef2ff; color: #4338ca; text-transform: capitalize; }
    .empty-note { padding: 30px 10px; text-align: center; color: var(--st-muted, #94a3b8); font-size: 13px; }
    @media (max-width: 900px) { .dash-cols { grid-template-columns: 1fr; } }
  `]
})
export class MyTaskDashboardView implements OnInit {
  loading = true;
  total = 0;
  scheduled = 0;
  dueSoon = 0;
  overdue = 0;
  tasks: MyTask[] = [];

  constructor(public router: Router,
              public activatedRoute: ActivatedRoute,
              private myTaskService: MyTaskService) {
  }

  ngOnInit() {
    const query = new MyTaskQueryOptions();
    query.take = 100;
    query.page = 1;
    this.myTaskService.list(query).subscribe(resp => {
      this.total = resp?.count ?? 0;
      const entities: MyTask[] = resp?.entities || [];
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const in7 = new Date(today); in7.setDate(in7.getDate() + 7);

      let sched = 0, soon = 0, late = 0;
      const scored: { t: MyTask, due: Date }[] = [];

      for (const t of entities) {
        const dueStr = t.nextRunLog?.dueDate || t.schedules?.[0]?.nextRunSchedule?.dueDate;
        const hasSchedule = (t.schedules?.length || 0) > 0 || !!t.nextRunLog?.dueDate;
        if (hasSchedule) sched++;
        if (dueStr) {
          const due = new Date(dueStr); due.setHours(0, 0, 0, 0);
          if (due < today) late++;
          else if (due <= in7) soon++;
          scored.push({ t, due });
        }
      }

      this.scheduled = sched;
      this.dueSoon = soon;
      this.overdue = late;
      this.tasks = scored.sort((a, b) => a.due.getTime() - b.due.getTime()).slice(0, 8).map(s => s.t);
      this.loading = false;
    }, () => { this.loading = false; });
  }

  dueDateOf(task: MyTask): Date | null {
    const s = task.nextRunLog?.dueDate || task.schedules?.[0]?.nextRunSchedule?.dueDate;
    return s ? new Date(s) : null;
  }

  dueClass(task: MyTask): string {
    const d = this.dueDateOf(task);
    if (!d) return '';
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const in7 = new Date(today); in7.setDate(in7.getDate() + 7);
    if (d < today) return 'due-late';
    if (d <= in7) return 'due-soon';
    return 'due-ok';
  }

  dueLabel(task: MyTask): string {
    const d = this.dueDateOf(task);
    if (!d) return 'Unscheduled';
    return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  }

  go(route: string): void {
    this.router.navigate([route], { relativeTo: this.activatedRoute.parent });
  }
}
