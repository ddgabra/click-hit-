import { getDb, schema } from "@/lib/db";

export async function GET() {
  try {
    getDb();
    return Response.json({ status: "ok", timestamp: new Date().toISOString() });
  } catch {
    return Response.json({ status: "error" }, { status: 503 });
  }
}
