import {Component, OnInit, TemplateRef, ViewChild} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {ViewExtender} from "@app-global";
import {Customer} from "../../domains/customer.serializer";
import {CustomerService} from "../../services/customer.service";

@Component({
  templateUrl: './main.html', standalone: false,
  providers: [CustomerService]
})
export class DashboardView extends ViewExtender<Customer> implements OnInit {
  @ViewChild('actionTemplate', {static: true}) override actionTemplate!: TemplateRef<any>;
  constructor(public override activatedRoute: ActivatedRoute,
              public override service: CustomerService) {
    super(activatedRoute, service);
  }

  ngOnInit() {}
}
