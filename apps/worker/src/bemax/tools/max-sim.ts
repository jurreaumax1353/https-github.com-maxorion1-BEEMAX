import type { Env } from "../../types.js";
import { maxSimApi } from "../../max-sim.js";
import type { ContextualBemaxTool, ToolExecutionContext } from "./contracts.js";

/** Adapter over Portal-OS1's MAX-SIM endpoint; it delegates to the existing simulation service. */
export class MaxSimTool implements ContextualBemaxTool {
  readonly id = "max-sim.latest";
  readonly name = "MAX-SIM latest scenario";
  readonly description = "Retrieve the latest completed MAX-SIM scenario for a game.";

  constructor(private readonly env: Env) {}

  async execute(input: unknown, _context?: ToolExecutionContext): Promise<unknown> {
    if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("MAX-SIM input must be an object");
    const gameId = (input as Record<string, unknown>).gameId;
    if (typeof gameId !== "string" || !gameId.trim() || gameId.length > 120) throw new Error("A valid gameId is required");
    const request = new Request(`https://bemax.internal/api/max-sim/games/${encodeURIComponent(gameId)}/latest`, { method: "GET" });
    const response = await maxSimApi(request, this.env);
    if (!response) throw new Error("MAX-SIM does not support this request");
    const body: unknown = await response.json();
    if (!response.ok) throw new Error("MAX-SIM request failed");
    return body;
  }
}
