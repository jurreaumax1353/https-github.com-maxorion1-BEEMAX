export interface PortalRoute {

  key: string;

  path: string;

  title: string;
}

export const PortalRegistry:
  Record<string, PortalRoute> = {

  dashboard: {
    key: "dashboard",
    path: "/",
    title: "Dashboard"
  },

  bemax: {
    key: "bemax",
    path: "/bemax",
    title: "BEEMAX"
  },

  sports: {
    key: "sports",
    path: "/sports",
    title: "MAX Sports"
  },

  marketplace: {
    key: "marketplace",
    path: "/marketplace",
    title: "Marketplace"
  },

  products: {
    key: "products",
    path: "/products",
    title: "Products"
  },

  governance: {
    key: "governance",
    path: "/governance",
    title: "Governance"
  },

  analytics: {
    key: "analytics",
    path: "/analytics",
    title: "Analytics"
  },

  forecasting: {
    key: "forecasting",
    path: "/forecasting",
    title: "Forecasting"
  },

  runtime: {
    key: "runtime",
    path: "/runtime",
    title: "Runtime"
  },

  ecosystem: {
    key: "ecosystem",
    path: "/ecosystem",
    title: "Ecosystem"
  }
};
