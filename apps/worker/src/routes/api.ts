import { sportsApi } from "./sports.js";
import { withMissionControlV2Telemetry } from "./sports-v2-telemetry.js";
import type { Env } from "../types.js";

export async function routeApi(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const sports = await sportsApi(request, env);
  if (sports) return withMissionControlV2Telemetry(request, sports, env);
  return Response.json({ error: "Not found" }, { status: 404 });
}
