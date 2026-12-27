import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { artworkMoves } from "./site/app/artworkMorph";

const TABS = new Set(["/", "/services", "/book", "/about"]);

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    // Screens push in from the right and slide back out, except between tabs, which cross-fade, and
    // services, whose artwork opens into the next screen (see src/site/app/artworkMorph.ts).
    defaultViewTransition: {
      types: ({ fromLocation, toLocation, pathChanged }) => {
        if (!fromLocation || !pathChanged) return false;
        const from = fromLocation.pathname;
        const to = toLocation.pathname;
        if (TABS.has(to) && TABS.has(from)) return ["tab"];
        const back = (toLocation.state.__TSR_index ?? 0) < (fromLocation.state.__TSR_index ?? 0);
        if (artworkMoves(back)) return ["open"];
        return [back ? "back" : TABS.has(to) ? "tab" : "forward"];
      },
    },
    defaultPreloadStaleTime: 0,
  });

  return router;
};
