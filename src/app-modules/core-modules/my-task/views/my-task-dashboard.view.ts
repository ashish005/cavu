import {Component, OnInit} from "@angular/core";
import {ActivatedRoute, Router} from "@angular/router";
import {MyTaskService} from "../services/my-task.service";
import {MyTask, MyTaskQueryOptions} from "../domains/my-task.serializer";

@Component({
  standalone: false,
  templateUrl: './templates/my-task-dashboard.html'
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
