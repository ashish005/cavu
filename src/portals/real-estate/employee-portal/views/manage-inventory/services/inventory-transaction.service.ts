import {Injectable, Injector} from "@angular/core";
import {
    PurchaseOrder, PurchaseOrderSerializer,
    SaleOrder, SaleOrderSerializer
} from "../domains/inventory-transaction.serializer";
import  { RmsResourceService } from "@app-global";


@Injectable({ providedIn: 'root'})
export class PurchaseOrderService extends RmsResourceService<PurchaseOrder>{
    constructor(public override injector: Injector) { super(injector, 'inventoryTransaction', new PurchaseOrderSerializer()); }
}

@Injectable({ providedIn: 'root'})
export class SaleOrderService extends RmsResourceService<SaleOrder>{
    constructor(public override injector: Injector) { super(injector, 'inventoryTransaction', new SaleOrderSerializer()); }
}
