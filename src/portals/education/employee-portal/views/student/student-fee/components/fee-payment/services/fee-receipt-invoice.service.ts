import {Injectable, Injector} from "@angular/core";
import {BatchReceipt, BatchReceiptSerializer} from "../domain/batch-receipt.serializer"
import {EduResourceService} from "@app-global";

@Injectable()
export class BatchFeeReceiptService extends EduResourceService<BatchReceipt> {
    constructor(public override injector: Injector) { super(injector, 'FeePayment/receipt', new BatchReceiptSerializer()); }
}