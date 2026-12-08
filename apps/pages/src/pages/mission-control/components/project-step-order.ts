/** Present the dependency order without altering execution or the persisted project. */
export function orderProjectSteps<T extends { stepKey: string }>(steps: T[], dependencies: Array<{ stepKey: string; dependsOn: string }>): T[] {
  const remaining = [...steps], ordered: T[] = [], completed = new Set<string>();
  while (remaining.length) {
    const index = remaining.findIndex((step) => dependencies.filter((edge) => edge.stepKey === step.stepKey).every((edge) => completed.has(edge.dependsOn)));
    if (index === -1) return [...ordered, ...remaining];
    const [step] = remaining.splice(index, 1);
    ordered.push(step!); completed.add(step!.stepKey);
  }
  return ordered;
}
