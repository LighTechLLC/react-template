import {
  createRootRouteWithContext,
  Navigate,
  Outlet,
} from "@tanstack/react-router";
import React, { useEffect, useState } from "react";

function RootComponent() {
  const [DevtoolsEl, setDevtoolsEl] = useState<React.ReactNode | null>(null);

  useEffect(() => {
    // load devtools only in development on the client
    if (!import.meta.env.DEV) return;

    let mounted = true;
    Promise.all([
      import("@tanstack/react-devtools").catch(() => null),
      import("@tanstack/react-router-devtools").catch(() => null),
    ]).then(([devtoolsMod, routerPanelMod]) => {
      if (!mounted) return;
      try {
        const Dev = devtoolsMod?.TanstackDevtools;
        const Panel = routerPanelMod?.TanStackRouterDevtoolsPanel;
        if (Dev && Panel) {
          setDevtoolsEl(
            <Dev
              config={{ position: "bottom-left" }}
              plugins={[{ name: "Tanstack Router", render: <Panel /> }]}
            />
          );
        }
      } catch {
        // ignore
      }
    });

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <>
      <Outlet />
      {DevtoolsEl}
    </>
  );
}

interface MyRouterContext {
  // The ReturnType of your useAuth hook or the value of your AuthContext
  // auth: ReturnType<typeof useAuth>;
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
  component: RootComponent,
  notFoundComponent: () => <Navigate to="/test" />,
});
