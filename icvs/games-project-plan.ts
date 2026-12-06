/** Pre-build drafts use the existing ICV capabilities and require review at every step. */
export function gamesProjectPlan(name: string) {
  const title = name.trim();
  const label = title.slice(0, 110);
  return {
    name: title,
    module: "max-games",
    steps: [
      { key: "intake", name: `Define product intake for ${label}`, capability: "analysis", dependsOn: [] },
      { key: "market", name: `Assess market evidence for ${label}`, capability: "analysis", dependsOn: ["intake"] },
      { key: "requirements", name: `Draft requirements for ${label}`, capability: "writing", dependsOn: ["market"] },
      { key: "design", name: `Draft experience and UX for ${label}`, capability: "writing", dependsOn: ["requirements"] },
      { key: "architecture", name: `Draft architecture for ${label}`, capability: "analysis", dependsOn: ["design"] },
      { key: "build-plan", name: `Draft implementation plan for ${label}`, capability: "writing", dependsOn: ["architecture"] },
      { key: "test-plan", name: `Draft quality and compliance plan for ${label}`, capability: "analysis", dependsOn: ["build-plan"] },
      { key: "review", name: `Review the draft plan for ${label}`, capability: "review", dependsOn: ["test-plan"] },
    ],
  };
}
