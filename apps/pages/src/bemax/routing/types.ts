export type PortalIntentType =
  | "navigate"
  | "query"
  | "simulate"
  | "tool";

export interface PortalIntent {
  type: PortalIntentType;

  target: string;

  confidence: number;

  originalQuery: string;

  parameters?: Record<
    string,
    unknown
  >;
}
