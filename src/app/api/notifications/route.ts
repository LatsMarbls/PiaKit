import { getPrincipal } from "@/access-control/principal";
import { auditActionLabel, listAuditEvents } from "@/access-control/audit";
import { getDb } from "@/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const principal = await getPrincipal();
  if (!principal) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const events = await listAuditEvents(getDb(), { limit: 8 });
  return Response.json({
    items: events.map((event) => ({
      id: event.id,
      title: auditActionLabel(event.action),
      actor: event.actorName ?? "System",
      when: event.createdAt.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    })),
  });
}
