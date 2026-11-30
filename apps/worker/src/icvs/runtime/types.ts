import type { ICV } from "./types.js";

export type ICVLifecycleState = "registered" | "training" | "validated" | "certified" | "deployed" | "suspended";
export interface ICVRegistration extends ICV { state: ICVLifecycleState }
export interface ICVTask { id: string; objective: string; input: unknown; capability?: string }
export interface ICVExecutionResult { icvId: string; taskId: string; success: boolean; output?: unknown; durationMs: number; confidence: number }
