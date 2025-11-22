import { NextRequest, NextResponse } from "next/server";
import { getWorkflow } from "@/lib/state";

export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest, ctx: { params: { id: string } }) {
  const { id } = ctx.params;
  const rec = getWorkflow(id);
  if (!rec) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(rec.workflow, {
    headers: {
      "content-disposition": `attachment; filename="workflow-${id}.json"`
    }
  });
}
