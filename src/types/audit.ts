export type AuditEvent = {
  id: string;
  action: string;
  targetType: string;
  targetId: string | null;
  meta: string | null;
  createdAt: Date;
  actorId: string | null;
  actorName: string | null;
  actorEmail: string | null;
};
