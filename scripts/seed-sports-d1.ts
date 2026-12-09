import type { D1Database } from "@cloudflare/workers-types";
import { seedSportsDatabase } from "../services/sports-data/seed.js";

/** Invoke from an explicitly bound local Wrangler/Miniflare D1 harness. */
export async function runSeed(env: { DB: D1Database }) {
  return seedSportsDatabase(env.DB);
}

if (typeof process !== "undefined" && process.argv[1]?.endsWith("seed-sports-d1.ts")) {
  console.info("MAX-SPORTS seed runner loaded. Invoke runSeed({ DB }) from a local Wrangler D1 harness after applying migrations.");
}
