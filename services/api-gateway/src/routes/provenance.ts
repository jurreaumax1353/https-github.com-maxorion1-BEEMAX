import { newRouter, unavailable } from "./shared.js";

export const provenanceRouter = newRouter();
provenanceRouter.get("/:id", async (c) => c.env.services.provenance
  ? c.json(await c.env.services.provenance.get(c.req.param("id"))) : c.json(unavailable("Simulation provenance"), 503));
provenanceRouter.post("/:id/verify", async (c) => c.env.services.provenance
  ? c.json(await c.env.services.provenance.verify(c.req.param("id"))) : c.json(unavailable("Simulation provenance"), 503));
for (const path of ["/:id", "/:id/verify"])
  provenanceRouter.all(path, (c) => c.json({ error: "Method not allowed" }, 405));
