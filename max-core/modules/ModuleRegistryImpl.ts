import { copyJson } from "../state/value.js";
import type { ModuleManifest } from "./ModuleManifest.js";
import type { ModuleRegistry } from "./ModuleRegistry.js";

/** Runtime declarations are independent of the Portal's product catalog. */
export class ModuleRegistryImpl implements ModuleRegistry {
  private readonly modules = new Map<string, ModuleManifest>();

  register(manifest: ModuleManifest): void {
    if (!manifest || [manifest.id, manifest.name, manifest.version, manifest.category, manifest.status]
      .some((value) => typeof value !== "string" || !value.trim())) throw new TypeError("Invalid module manifest");
    for (const values of [manifest.dependencies, manifest.capabilities, manifest.domains, manifest.routes]) {
      if (!Array.isArray(values) || values.some((value) => typeof value !== "string" || !value.trim()))
        throw new TypeError("Invalid module manifest list");
    }
    if (this.modules.has(manifest.id)) throw new Error(`Duplicate module: ${manifest.id}`);
    this.modules.set(manifest.id, copyJson(manifest));
  }

  unregister(id: string): void { this.modules.delete(id); }
  get(id: string): ModuleManifest | undefined {
    const manifest = this.modules.get(id);
    return manifest && copyJson(manifest);
  }
  list(): ModuleManifest[] { return [...this.modules.values()].map((manifest) => copyJson(manifest)); }
  resolveCapabilities(capability: string): ModuleManifest[] {
    return this.list().filter((module) => module.capabilities.includes(capability));
  }
  resolveDependencies(id: string): ModuleManifest[] {
    const visiting = new Set<string>();
    const visited = new Set<string>();
    const result: ModuleManifest[] = [];
    const visit = (key: string) => {
      if (visiting.has(key)) throw new Error(`Module dependency cycle: ${key}`);
      if (visited.has(key)) return;
      const module = this.get(key);
      if (!module) throw new Error(`Module not found: ${key}`);
      visiting.add(key);
      for (const dependency of module.dependencies) visit(dependency);
      visiting.delete(key);
      visited.add(key);
      if (key !== id) result.push(module);
    };
    visit(id);
    return result;
  }
}
