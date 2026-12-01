export interface ModuleManifest {
  id: string;
  name: string;
  version: string;
  category: string;
  status: string;
  dependencies: string[];
  capabilities: string[];
  domains: string[];
  routes: string[];
}
