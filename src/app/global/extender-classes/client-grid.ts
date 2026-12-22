/**
 * Client-side paging + filtering for employee-portal views that load a full
 * list via listAll() (no server-side query options). Views keep `allData`,
 * expose a sliced page through view(), and feed org-grid-pagination events
 * back through applyPager().
 */
export class ClientGrid {
    query = '';
    status = '';
    page = 1;
    take = 25;
    allData: any[] = [];
    searchable: string[];
    statusField?: string;

    constructor(searchable: string[] = [], statusField?: string) {
        this.searchable = searchable;
        this.statusField = statusField;
    }

    get skip(): number { return (this.page - 1) * this.take; }

    setData(rows: any[]) {
        this.allData = rows || [];
        this.page = 1;
    }

    private val(row: any, field: string): any {
        return field.split('.').reduce((o: any, k: string) => o?.[k], row);
    }

    filtered(): any[] {
        const q = (this.query || '').trim().toLowerCase();
        let rows = this.allData;
        if (q && this.searchable.length) {
            rows = rows.filter(r =>
                this.searchable.some(f => String(this.val(r, f) ?? '').toLowerCase().includes(q)));
        }
        if (this.status && this.statusField) {
            rows = rows.filter(r => String(this.val(r, this.statusField!) ?? '') === this.status);
        }
        return rows;
    }

    view(): { rows: any[]; total: number } {
        const f = this.filtered();
        return { rows: f.slice(this.skip, this.skip + this.take), total: f.length };
    }

    applyPager(p: any) {
        this.take = p?.take || this.take;
        this.page = Math.floor((p?.skip || 0) / this.take) + 1;
    }

    reset() {
        this.query = '';
        this.status = '';
        this.page = 1;
    }
}
