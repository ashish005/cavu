import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ViewExtender} from "@app-global";
import {Customer} from "../../domains/customer.serializer";
import {CustomerService} from "../../services/customer.service";

@Component({
  selector: 'app-customer-profile',
  templateUrl: './main.html', standalone: false,
  providers: [CustomerService]
})
export class ProfileView extends ViewExtender<Customer> implements OnInit {
  customer: Customer | null = null;
  loading = false;
  error: string | null = null;

  constructor(public override activatedRoute: ActivatedRoute,
              public override service: CustomerService) {
    super(activatedRoute, service);
  }

  ngOnInit() {
    this.refresh();
  }

  refresh() {
    this.loading = true;
    this.error = null;
    this.service.getMe().subscribe({
      next: (res: Customer) => {
        this.customer = new Customer(res);
        this.loading = false;
      },
      error: (err: any) => {
        this.error = err?.error?.error_description || err?.message || 'Failed to load profile';
        this.loading = false;
      }
    });
  }
}
