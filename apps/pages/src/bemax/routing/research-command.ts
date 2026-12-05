/** Recognise only an explicit request to create a research workflow. */
export function researchWorkflowCommand(input: string): string | null {
  const match = input.trim().match(/^create\s+(?:a\s+)?(research\s+)?workflow\s*:\s*([\s\S]+)$/i);
  if (!match) return null;
  let name = match[2]!.trim();
  if ((name.startsWith('"') && name.endsWith('"')) || (name.startsWith("“") && name.endsWith("”"))) name = name.slice(1, -1).trim();
  if (!name || (!match[1] && !/^research\b/i.test(name))) return null;
  return name;
}

/** A direct research imperative starts the supervised demonstration path. */
export function researchExecutionCommand(input: string): string | null {
  let request = input.trim().replace(/^beemax\s*:\s*/i, "").trim();
  if ((request.startsWith('"') && request.endsWith('"')) || (request.startsWith("“") && request.endsWith("”"))) request = request.slice(1, -1).trim();
  return /^research\s+\S/i.test(request) ? request : null;
}
