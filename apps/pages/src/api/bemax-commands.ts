import { api } from "./client";
export interface BemaxCommandPreview { proposalId: string; toolId: string; input: Record<string, string>; preview: string; expiresAt: string; snapshot: string }
export interface BemaxCommandExecution { result?: { status: number; body: unknown }; replayed?: boolean; error?: string; detail?: unknown }
export const runBemaxCommand = (command: string) => api<unknown>("/api/bemax/commands/preview", { method: "POST", body: JSON.stringify({ command }) });
export const previewBemaxCommand = (command: string) => api<BemaxCommandPreview>("/api/bemax/commands/preview", { method: "POST", body: JSON.stringify({ command }) });
export const executeBemaxCommand = (proposalId: string) => api<BemaxCommandExecution>("/api/bemax/commands/execute", { method: "POST", body: JSON.stringify({ proposalId, confirmation: true }), headers: { "Idempotency-Key": crypto.randomUUID() } });
