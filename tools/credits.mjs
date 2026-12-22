#!/usr/bin/env node
// ElevenLabs credits left (GET /v1/user/subscription, spends nothing). Never prints the key.
//   node tools/credits.mjs [characters_you_plan_to_spend]     exit code 2 if there are not enough credits
import { pathToFileURL } from "node:url";
import { API, apiKey } from "./_common.mjs";

export async function remaining(project) {
  const r = await fetch(API + "/v1/user/subscription", { headers: { "xi-api-key": apiKey(project) } });
  if (!r.ok) throw new Error(`ElevenLabs answered ${r.status} (check the key)`);
  const d = await r.json();
  return { left: d.character_limit - d.character_count, limit: d.character_limit, tier: d.tier ?? "?" };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const need = Number(process.argv[2] || 0), c = await remaining();
  console.log(`credits: ${c.left} left of ${c.limit} (plan ${c.tier})` + (need ? `; after ${need}: ${c.left - need}` : ""));
  if (need && c.left < need) process.exit(2);
}
