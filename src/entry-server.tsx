import React from "react";
import { renderToString } from "react-dom/server";
import App from "./App";
import ErrorBoundary from "./components/ErrorBoundary";
import { SSR_ROUTE_PAGES } from "./routes/ssrRoutePages";
import {
  getAllPrerenderRoutes,
  resolveSsrRouteHead,
  type SsrRouteHead,
} from "./lib/ssrRouteMeta";
import {
  type BloggerPost,
  mergeWithFallbackPosts,
  normalizeSnapshotPosts,
  parseBloggerFeedEntries,
  setSsrBloggerPosts,
  TOP_TAX_MISTAKES_FALLBACK_POST,
} from "./utils/bloggerFeed";
import { toBloggerPostPreview } from "./utils/bloggerPreviews";

export interface RenderRouteResult {
  html: string;
  head: SsrRouteHead;
}

export interface RenderRouteOptions {
  bloggerPosts?: BloggerPost[];
}

/**
 * Renders any live DiasUAE route into a complete static HTML string along with
 * its route-specific <head> metadata and JSON-LD structured data using native
 * React server rendering (`react-dom/server`).
 *
 * Uses `SSR_ROUTE_PAGES` (synchronous imports) ONLY during build-time SSG while
 * the client bundle uses `CLIENT_LAZY_PAGES` (`React.lazy`) for full route splitting.
 */
export function render(
  url: string,
  options?: RenderRouteOptions
): RenderRouteResult {
  const posts =
    options?.bloggerPosts && options.bloggerPosts.length > 0
      ? options.bloggerPosts
      : undefined;
  setSsrBloggerPosts(posts || null);

  const previews = posts ? posts.slice(0, 3).map(toBloggerPostPreview) : undefined;
  const head = resolveSsrRouteHead(url, posts);
  const html = renderToString(
    React.createElement(
      React.StrictMode,
      null,
      React.createElement(
        ErrorBoundary,
        null,
        React.createElement(App, {
          initialPath: url,
          initialBloggerPosts: posts,
          initialBloggerPreviews: previews,
          routePages: SSR_ROUTE_PAGES,
        })
      )
    )
  );

  return { html, head };
}

export {
  getAllPrerenderRoutes,
  resolveSsrRouteHead,
  parseBloggerFeedEntries,
  normalizeSnapshotPosts,
  mergeWithFallbackPosts,
  TOP_TAX_MISTAKES_FALLBACK_POST,
};
