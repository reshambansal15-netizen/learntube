import { createStart, createMiddleware } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";

import { renderErrorPage } from "./lib/error-page";

// Same-origin check for non-GET requests, guarding against a POST fired from
// a page on a sibling subdomain (SameSite=Lax alone doesn't stop that case).
// Defined inline (rather than imported from src/server) because start.ts is
// also evaluated in the client environment, which cannot import server-only
// modules directly — this middleware's .server() callback still only runs
// on the server.
const csrfMiddleware = createMiddleware().server(async ({ next }) => {
  const request = getRequest();
  if (request.method !== "GET" && request.method !== "HEAD") {
    const origin = request.headers.get("origin");
    const appOrigin = process.env.APP_ORIGIN;
    if (appOrigin && (!origin || new URL(origin).origin !== appOrigin)) {
      throw new Error("Origin check failed");
    }
  }
  return next();
});

const errorMiddleware = createMiddleware().server(async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    if (error != null && typeof error === "object" && "statusCode" in error) {
      throw error;
    }
    console.error(error);
    return new Response(renderErrorPage(), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
});

export const startInstance = createStart(() => ({
  requestMiddleware: [errorMiddleware, csrfMiddleware],
}));
