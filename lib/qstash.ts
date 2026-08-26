import { Client } from "@upstash/qstash";
import { Receiver } from "@upstash/qstash";
import { appUrl } from "@/lib/supabase/env";

export type ProcessPrJob = {
  repoId: string;
  prNumber: number;
  commitSha: string | null;
  deliveryId: string;
};

export function hasQstash() {
  return Boolean(process.env.QSTASH_TOKEN);
}

export async function enqueueProcessPr(job: ProcessPrJob) {
  const client = new Client({ token: process.env.QSTASH_TOKEN! });
  await client.publishJSON({
    url: `${appUrl()}/api/jobs/process-pr`,
    body: job,
  });
}

export async function verifyQstashSignature(signature: string | null, body: string) {
  if (!process.env.QSTASH_CURRENT_SIGNING_KEY) {
    return process.env.NODE_ENV !== "production";
  }
  if (!signature) return false;
  const receiver = new Receiver({
    currentSigningKey: process.env.QSTASH_CURRENT_SIGNING_KEY,
    nextSigningKey: process.env.QSTASH_NEXT_SIGNING_KEY ?? process.env.QSTASH_CURRENT_SIGNING_KEY,
  });
  try {
    await receiver.verify({ signature, body });
    return true;
  } catch {
    return false;
  }
}
