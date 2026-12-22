import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from "@angular/router";
import {ViewExtender, ClientGrid} from "@app-global";
import {CoreResponse} from "@app-global";
import {VehicleModel} from "../../domains/customer.serializer";
import {RentalPlan} from "../../domains/customer.serializer";
import {CustomerService} from "../../services/customer.service";

@Component({
  selector: 'app-customer-catalog',
  templateUrl: './main.html', styles: [`:host{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;height:100%;}`],
  standalone: false,
  providers: [CustomerService]
})
export class CatalogView extends ViewExtender<VehicleModel> implements OnInit {
  loading = false;
  error: string | null = null;
  plans: RentalPlan[] = [];
  selectedModel: VehicleModel | null = null;
  allModels: VehicleModel[] = [];
  typeFilter = '';
  transFilter = '';
  fuelFilter = '';

  clientGrid = new ClientGrid();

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

    applyClientView() {
    if (!this.clientGrid.searchable.length) {
      this.clientGrid.searchable = (this.gridOptions?.columnDefs || []).map((c: any) => c.field).filter(Boolean);
    }
    const v = this.clientGrid.view();
    this.gridData = v.rows;
    this.gridOptions.total = v.total;
  }

  override applyFilters() {
    const filtered = this.allModels.filter(m =>
      (!this.typeFilter || m.vehicleTypeName === this.typeFilter) &&
      (!this.transFilter || m.transmission === this.transFilter) &&
      (!this.fuelFilter || m.fuelType === this.fuelFilter));
    this.gridData = filtered;
    this.clientGrid.setData(filtered);
    this.clientGrid.page = 1;
    this.applyClientView();
  }

  setTypeFilter(v: string) { this.typeFilter = v; this.applyFilters(); }
  setTransFilter(v: string) { this.transFilter = v; this.applyFilters(); }
  setFuelFilter(v: string) { this.fuelFilter = v; this.applyFilters(); }

  get distinctTypes(): string[] { return this.distinct('vehicleTypeName'); }
  get distinctTrans(): string[] { return this.distinct('transmission'); }
  get distinctFuels(): string[] { return this.distinct('fuelType'); }
  private distinct(field: 'vehicleTypeName' | 'transmission' | 'fuelType'): string[] {
    return [...new Set(this.allModels.map(m => (m as any)[field]).filter(Boolean))] as string[];
  }
  get visibleCount(): number { return this.clientGrid.view().total; }
  override resetFilters() { this.clientGrid.reset(); this.applyClientView(); }
  override moveToPage(pager?: any) { this.clientGrid.applyPager(pager); this.applyClientView(); }

  loadModels() {
    this.loading = true;
    this.service.getVehicleModels().subscribe({
      next: (resp: CoreResponse<VehicleModel[]>) => {
        this.loading = false;
        this.isLoading = false;
        this.allModels = resp.entities?.map((m: any) => new VehicleModel(m)) || [];
        this.gridData = this.allModels;
        this.clientGrid.setData(this.gridData);
        this.applyClientView();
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
