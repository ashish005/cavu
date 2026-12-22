import {
    Component,
    OnDestroy,
    OnInit
} from "@angular/core";
import {DateFormatCell, ViewExtender} from "@app-global";
import {ActivatedRoute, Router} from "@angular/router";
import {VehicleInspection, VehicleInspectionQueryOptions} from "../domains/vehicle-inspection.serializer";
import {VehicleQueryOptions} from "../domains/vehicle.serializer";
import {VehicleInspectionService} from "../services/vehicle-inspection.service";
import {VehicleService} from "../services/vehicle.service";
import {VehicleAPIResolver} from "../services/api.resolver";
import {VehicleInspectionStatusCellComponent} from "../grid-cells/vehicle-inspection-grid-cell.component";

@Component({
    selector: 'app-vehicle-inspection',
    templateUrl: './templates/inspection.html',
  styles: [`:host{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;height:100%;}`],
  standalone: false
})
export class VehicleInspectionView extends ViewExtender<VehicleInspection> implements OnInit, OnDestroy{
  override coreState: VehicleInspectionQueryOptions = new VehicleInspectionQueryOptions();
  vehicles: any[] = [];
    constructor(public router: Router,
                public apiResolver: VehicleAPIResolver, public override activatedRoute: ActivatedRoute, public override service: VehicleInspectionService,
                private vehicleService: VehicleService
    ) {
        super(activatedRoute, service);
        this.gridOptions.header =  { title: '', desc: '', add: false, refresh: true, edit: false, delete: false };
        this.gridOptions.columnDefs = [
            {headerName: 'Vehicle No', field: 'vehicleNo' },
            {headerName: 'Due Date', field: 'dueDate', cellTemplate: DateFormatCell },
            {headerName: 'Status', cellTemplate: VehicleInspectionStatusCellComponent },
            {headerName: 'Inspected By', field: 'inspectedByName' },
            {headerName: 'Detail Count', field: 'detailCount' }
        ];
    }

    ngOnInit(){
        this.apiResolver.resolve();
        super.populateGrid();
        const opts: any = new VehicleQueryOptions();
        opts.take = 500;
        this.vehicleService.list(opts).subscribe((r: any) => {
            this.vehicles = r?.entities || r?.data || (Array.isArray(r) ? r : []);
        });
    }
    override ngOnDestroy(){ super.ngOnDestroy(); }

    actionCb(row: VehicleInspection){}

    createNew(){}
}
