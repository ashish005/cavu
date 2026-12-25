export interface OfflineOperation {
  id: string;
  type: string;
  entityType?: string;
  entityId?: string;
  payload: unknown;
  createdAt: string;
  attempts: number;
  idempotencyKey: string;
}