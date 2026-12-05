import React, { createContext, useContext } from "react";

interface RouteTransitionContextValue {
  routeKey: string;
  hasNavigated: boolean;
  isPageLoading: boolean;
}

const RouteTransitionContext = createContext<RouteTransitionContextValue>({
  routeKey: "/",
  hasNavigated: false,
  isPageLoading: false,
});

export const RouteTransitionProvider: React.FC<{
  routeKey: string;
  hasNavigated: boolean;
  isPageLoading?: boolean;
  children: React.ReactNode;
}> = ({ routeKey, hasNavigated, isPageLoading = false, children }) => (
  <RouteTransitionContext.Provider value={{ routeKey, hasNavigated, isPageLoading }}>
    {children}
  </RouteTransitionContext.Provider>
);

export const useRouteTransition = () => useContext(RouteTransitionContext);

export interface PageMainTransitionProps
  extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
}

/**
 * Lightweight CSS-only route entrance for <main id="main-content">.
 * Zero Framer Motion / `motion/react` runtime overhead on initial load so LCP
 * paints immediately (no opacity-0 delay on cold loads) while client-side
 * route transitions animate smoothly via CSS and respect prefers-reduced-motion.
 */
export const PageMainTransition: React.FC<PageMainTransitionProps> = ({
  children,
  id = "main-content",
  className = "",
  ...rest
}) => {
  const { hasNavigated } = useRouteTransition();

  return (
    <main
      id={id}
      className={`${hasNavigated ? "page-main-enter " : ""}${className}`.trim()}
      {...rest}
    >
      {children}
    </main>
  );
};

export default PageMainTransition;
