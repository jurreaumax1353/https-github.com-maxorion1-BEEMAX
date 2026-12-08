import type { APIRequestContext } from "@playwright/test";
import { expect, test } from "./fixtures";

test("BEEMAX completes a labelled research demonstration and Mission Control shows its history", async ({ page, baseURL }) => {
  const name = `Research synthetic E2E subject ${Date.now()}`;
  await page.goto(new URL("/portal/bemax", baseURL).toString());
  await page.getByLabel("Ask BEEMAX").fill(name);
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByText(/Started a research workflow demonstration/).first()).toBeVisible();
  await page.getByRole("link", { name: "View workflow in Mission Control" }).click();
  await expect(page.getByRole("heading", { name })).toBeVisible();
  await expect(page.getByText(/max-sport · completed · 100%/)).toBeVisible();
  await expect(page.getByText(/research-icv · completed/)).toBeVisible();
  await expect(page.getByText("Demonstration result: no research was performed.")).toBeVisible();
  await page.getByText("Research source setup", { exact: true }).click();
  await expect(page.getByText("Embedded reader: disabled")).toBeVisible();
  await expect(page.getByText("Daily reader limit: zero or invalid")).toBeVisible();
  await expect(page.getByText(/source approval, availability, network safety and costs still need verification/)).toBeVisible();
  for (const event of ["workflow_created", "capability_resolved", "assignment_created", "assignment_accepted", "execution_started", "result_stored", "workflow_completed"])
    await expect(page.getByText(new RegExp(event))).toBeVisible();
});

async function post(request: APIRequestContext, path: string, key: string, body?: unknown) {
  return request.post(path, { headers: { Authorization: "Bearer dev-bypass", "Idempotency-Key": key }, ...(body === undefined ? {} : { data: body }) });
}
test("workflow creation and execution tolerate retries and concurrent claims", async ({ request }) => {
  const registry = await request.get("/api/registry/icvs/research-icv", { headers: { Authorization: "Bearer dev-bypass" } });
  if (registry.status() === 404) {
    expect((await request.post("/api/registry/icvs", { headers: { Authorization: "Bearer dev-bypass" }, data: { id: "research-icv", name: "Research ICV", role: "research", domain: "global", supervisor: "bemax" } })).status()).toBe(201);
    expect((await request.post("/api/registry/icvs/research-icv/activate", { headers: { Authorization: "Bearer dev-bypass" } })).status()).toBe(200);
  } else expect((await registry.json()).status).toBe("active");
  const nonce = crypto.randomUUID(), body = { name: "Research synthetic concurrency", type: "research", module: "max-sport" };
  const creations = await Promise.all([post(request, "/api/workflows", `workflow-${nonce}`, body), post(request, "/api/workflows", `workflow-${nonce}`, body)]);
  expect(creations.map((response) => response.status()).sort()).toEqual([200, 201]);
  const created = await Promise.all(creations.map((response) => response.json()));
  expect(created[0].workflowId).toBe(created[1].workflowId);
  const workflowId = created[0].workflowId;
  expect((await post(request, `/api/runtime/workflows/${workflowId}/resolve`, `resolve-${nonce}`)).status()).toBe(200);
  const assignment = await post(request, "/api/assignments", `assign-${nonce}`, { workflowId, icvId: "research-icv" });
  expect(assignment.status()).toBe(201);
  const { assignmentId } = await assignment.json();
  expect((await post(request, `/api/assignments/${assignmentId}/accept`, `accept-${nonce}`)).status()).toBe(200);
  const claims = await Promise.all([post(request, `/api/runtime/assignments/${assignmentId}/execute`, `claim-a-${nonce}`), post(request, `/api/runtime/assignments/${assignmentId}/execute`, `claim-b-${nonce}`)]);
  expect(claims.map((response) => response.status()).sort()).toEqual([200, 409]);
  await expect.poll(async () => (await request.get(`/api/results/${workflowId}`, { headers: { Authorization: "Bearer dev-bypass" } })).status()).toBe(200);
  const detail = await request.get(`/api/workflows/history/${workflowId}`, { headers: { Authorization: "Bearer dev-bypass" } });
  expect((await detail.json()).workflow.status).toBe("completed");
});
