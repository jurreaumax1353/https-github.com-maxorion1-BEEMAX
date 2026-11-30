import { PortalIntent }
from "./types";

export function parseIntent(
  query: string
): PortalIntent {

  const lower =
    query.toLowerCase();

  const routes = [

    {
      keywords: [
        "sports",
        "max sports",
        "max-sports",
      ],
      target: "sports"
    },

    {
      keywords: [
        "marketplace"
      ],
      target: "marketplace"
    },

    {
      keywords: [
        "governance"
      ],
      target: "governance"
    },

    {
      keywords: [
        "products"
      ],
      target: "products"
    },

    {
      keywords: [
        "analytics"
      ],
      target: "analytics"
    },

    {
      keywords: [
        "forecast",
        "forecasting"
      ],
      target: "forecasting"
    },

    {
      keywords: [
        "runtime"
      ],
      target: "runtime"
    },

    {
      keywords: [
        "ecosystem"
      ],
      target: "ecosystem"
    }
  ];

  for (const route of routes) {

    const match =
      route.keywords.some(
        keyword =>
          lower.includes(
            keyword
          )
      );

    if (match) {

      return {
        type: "navigate",
        target: route.target,
        confidence: 0.95,
        originalQuery: query
      };
    }
  }

  if (
    lower.includes("simulate") ||
    lower.includes("forecast")
  ) {

    return {
      type: "simulate",
      target: "max-sim",
      confidence: 0.90,
      originalQuery: query
    };
  }

  return {
    type: "query",
    target: "",
    confidence: 0.50,
    originalQuery: query
  };
}
