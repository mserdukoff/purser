import { NextResponse } from "next/server";
import { processPullRequestJob } from "@/lib/pipeline/process-pr";
import { verifyQstashSignature, type ProcessPrJob } from "@/lib/qstash";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get("upstash-signature");

  if (!(await verifyQstashSignature(signature, body))) {
    return NextResponse.json({ error: "Invalid QStash signature" }, { status: 401 });
  }

  let job: ProcessPrJob;
  try {
    job = JSON.parse(body) as ProcessPrJob;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!job.repoId || !job.prNumber || !job.deliveryId) {
    return NextResponse.json({ error: "Missing job fields" }, { status: 400 });
  }

  const result = await processPullRequestJob(job);
  return NextResponse.json({ ok: true, result });
}
