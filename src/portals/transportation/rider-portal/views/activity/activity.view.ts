import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ViewExtender} from "@app-global";
import {RiderService} from "../../services/rider.service";

@Component({
  selector: 'app-rider-activity',
  templateUrl: './activity.view.html',
  providers: [RiderService],
  standalone: false
})
export class ActivityView extends ViewExtender<any> implements OnInit {
  constructor(
    public override activatedRoute: ActivatedRoute,
    public override service: RiderService,
    private riderService: RiderService
  ) {
    super(activatedRoute, service);
    this.gridOptions.header = { title: '', desc: '', add: false, refresh: true, edit: false, delete: false };
    this.gridOptions.columnDefs = [
      {headerName: 'Time', field: 'timestamp', width: 170,
        valueFormatter: (p: any) => p.value ? new Date(p.value).toLocaleString() : '—'},
      {headerName: 'Action', field: 'action', width: 200},
      {headerName: 'Details', field: 'details', width: 500}
    ];
  }

  ngOnInit() {
    this.populateGrid();
  }

  override ngOnDestroy() { super.ngOnDestroy(); }

  override moveToPage(_pager?: any) { this.populateGrid(); }

  override populateGrid() {
    this.isLoading = true;
    this.riderService.getMyActivity().subscribe({
      next: (data: any) => {
        const list = Array.isArray(data) ? data : [];
        this.gridData = list;
        this.gridOptions.total = this.gridData.length;
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });
  }
}
