import {Injectable} from "@angular/core";
import {Subject} from "rxjs";

export * from "./calc-helper";
export * from "./date-helper";
export * from "./func-helper";
export * from "./jwt-helper";
export * from "./string-helper";
export * from "./util-helper";

/** The API's message (validation, 403 "you need … permission", 409 conflicts) or a fallback. */
export const errorMessageOf = (error: any, fallback: string): string => {
    const body = error?.error;
    const validation = body?.errors && typeof body.errors === 'object' ? Object.values(body.errors).flat().filter(Boolean).join(' ') : null;
    return validation || body?.detail || body?.message || (typeof error?.message === 'string' ? error.message : null) || fallback;
};

export const unwrap = <T>(resp: any): T => {
    if (resp && resp.isSuccess === false) { throw {status: 200, error: resp, message: resp.message || 'The request was rejected.'}; }
    return resp?.data as T;
};

/** A button pressed inside a grid cell (org-grid has no output for cells, so cells report here and the view listens). */
export interface GridCellAction { action: string; row: any; }

@Injectable()
export class OrgAdminGridEvents {
    readonly actions$ = new Subject<GridCellAction>();
    emit(action: string, row: any) { this.actions$.next({action, row}); }
}