import {
  NavigateFunction
} from "react-router-dom";

import {
  PortalRegistry
} from "./registry";

export function routePortalIntent(
  target: string,
  navigate: NavigateFunction
) {

  const route =
    PortalRegistry[target];

  if (!route) {

    console.warn(
      `Unknown target: ${target}`
    );

    return;
  }

  navigate(route.path);
}
