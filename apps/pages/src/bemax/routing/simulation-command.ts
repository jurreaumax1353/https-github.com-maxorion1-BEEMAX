/** Open the local comparison only for an explicit MAX-SIM request. */
export function simulationCommand(input: string): boolean {
  return /^(?:please\s+)?(?:run|start|try)\s+(?:a\s+)?max[ -]sim(?:\s+(?:example|comparison|scenario))?[.!?]*$/i.test(input.trim());
}
