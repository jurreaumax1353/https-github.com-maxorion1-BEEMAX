export interface RegistryEntry { id: string; name?: string; status: string; dependencies?: string[]; health?: { status: string } }
export interface WorkflowDeclaration { id: string; status: string; sequence: string[] }
export interface RegistrySnapshot { modules: RegistryEntry[]; icvs: RegistryEntry[]; workflows: WorkflowDeclaration[] }
export interface RouteResult {
  requestId: string;
  data: { intent: { name: string; domain: string; action: string; confidence: number | null } | null;
    routing: { target_module: string; target_icv: string[]; workflow: string } | null;
    response: { status: string; correlation_id: string; execution_path: unknown[] } };
}
