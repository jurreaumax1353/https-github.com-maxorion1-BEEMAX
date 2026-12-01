import { describe, expect, it } from "vitest";
import { Kernel, ModuleRegistryImpl, type ModuleManifest } from "../index.js";

const module = (id: string, dependencies: string[] = [], capabilities: string[] = []): ModuleManifest => ({
  id, name: id, version: "1", category: "test", status: "available",
  dependencies, capabilities, domains: [], routes: [],
});

describe("runtime module registry", () => {
  it("registers, discovers by capability and returns independent manifests", () => {
    const kernel = new Kernel();
    const a = module("sports", [], ["game"]);
    kernel.modules.register(a);
    a.capabilities.push("changed");
    expect(kernel.context.modules).toBe(kernel.modules);
    expect(kernel.modules.get("sports")?.capabilities).toEqual(["game"]);
    const found = kernel.modules.resolveCapabilities("game");
    expect(found.map(({ id }) => id)).toEqual(["sports"]);
    found[0]!.capabilities.length = 0;
    expect(kernel.modules.list()[0]!.capabilities).toEqual(["game"]);
    expect(() => kernel.modules.register(a)).toThrow("Duplicate");
    kernel.modules.unregister("sports");
    expect(kernel.modules.get("sports")).toBeUndefined();
  });

  it("resolves dependencies in order and detects missing entries and cycles", () => {
    const registry = new ModuleRegistryImpl();
    registry.register(module("base"));
    registry.register(module("physics", ["base"]));
    registry.register(module("sports", ["physics", "base"]));
    expect(registry.resolveDependencies("sports").map(({ id }) => id)).toEqual(["base", "physics"]);
    registry.unregister("base");
    expect(() => registry.resolveDependencies("sports")).toThrow("Module not found: base");
    registry.register(module("base", ["sports"]));
    expect(() => registry.resolveDependencies("sports")).toThrow("cycle");
  });
});
