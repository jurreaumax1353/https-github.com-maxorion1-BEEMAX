import type { ModuleManifest } from "./ModuleManifest.js";

export interface ModuleRegistry {
  register(module: ModuleManifest): void;
  unregister(id: string): void;
  get(id: string): ModuleManifest | undefined;
  list(): ModuleManifest[];
  resolveCapabilities(capability: string): ModuleManifest[];
  resolveDependencies(id: string): ModuleManifest[];
}
