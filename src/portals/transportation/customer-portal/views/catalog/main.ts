import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from "@angular/router";
import {ViewExtender} from "@app-global";
import {CoreResponse} from "@app-global";
import {VehicleModel} from "../../domains/customer.serializer";
import {RentalPlan} from "../../domains/customer.serializer";
import {CustomerService} from "../../services/customer.service";

@Component({
  selector: 'app-customer-catalog',
  templateUrl: './main.html', standalone: false,
  providers: [CustomerService]
})
export class CatalogView extends ViewExtender<VehicleModel> implements OnInit {
  loading = false;
  error: string | null = null;
  plans: RentalPlan[] = [];
  selectedModel: VehicleModel | null = null;

  constructor(public override activatedRoute: ActivatedRoute,
              public override service: CustomerService,
              private router: Router) {
    super(activatedRoute, service);
    this.gridOptions.header = { title: '', desc: '', add: false, refresh: true, edit: false, delete: false };
    this.gridOptions.columnDefs = [
      {headerName: 'Model', field: 'name', width: 150},
      {headerName: 'Manufacturer', field: 'manufacturerName', width: 150},
      {headerName: 'Type', field: 'vehicleTypeName', width: 120},
      {headerName: 'Seats', field: 'seatingCapacity', width: 80},
      {headerName: 'Transmission', field: 'transmission', width: 100},
      {headerName: 'Fuel', field: 'fuelType', width: 100},
      {headerName: 'AC', field: 'ac', width: 60},
    ];
  }

  ngOnInit() {
    this.loadModels();
    this.loadPlans();
  }

  override moveToPage(_pager?: any) { this.loadModels(); }

  loadModels() {
    this.loading = true;
    this.service.getVehicleModels().subscribe({
      next: (resp: CoreResponse<VehicleModel[]>) => {
        this.loading = false;
        this.isLoading = false;
        this.gridData = resp.entities?.map((m: any) => new VehicleModel(m)) || [];
        this.gridOptions.total = resp.count || 0;
        this.error = null;
      },
      error: (err: any) => {
        this.loading = false;
        this.isLoading = false;
        this.error = err?.error?.error_description || err?.message || 'Failed to load vehicle models';
      }
    });
  }

  loadPlans() {
    this.service.getRentalPlans().subscribe({
      next: (resp: CoreResponse<RentalPlan[]>) => {
        this.plans = resp.entities?.map((p: any) => new RentalPlan(p)) || [];
      },
      error: (err: any) => {
        this.error = err?.error?.error_description || err?.message || 'Failed to load rental plans';
      }
    });
  }

  selectModel(model: VehicleModel) {
    this.selectedModel = model;
  }

  reserve() {
    this.router.navigate(['../bookings'], { relativeTo: this.activatedRoute });
  }

  getPlanForModel(model: VehicleModel): RentalPlan | undefined {
    return this.plans.find(p => p.vehicleModelId === Number(model.id));
  }
}
