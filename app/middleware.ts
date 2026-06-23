import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { createTideCloakMiddleware } from "@tidecloak/nextjs/server";
import tcConfig from "./tidecloak.json";

export default createTideCloakMiddleware({
  config: tcConfig,
  protectedRoutes: {
    "/home": ["offline_access"],
    "/home/:path*": ["offline_access"],
    "/protected": ["offline_access"],
  },
  onFailure: (ctx: { token: string | null }, req: NextRequest) => {
    console.debug("Token verification failed", {
      path: req.nextUrl.pathname,
      ctx,
    });
    const redirectUrl = new URL("/", req.url);
    return NextResponse.redirect(redirectUrl);
  },
  onSuccess: (ctx: { payload: Record<string, any> }, req: NextRequest) => {
    return NextResponse.next();
  },
  onError: (err: unknown, req: NextRequest) => {
    console.error("[Middleware] error verifying token for", req.nextUrl.pathname, err);
    const redirectUrl = new URL("/auth/redirect", req.url);
    return NextResponse.redirect(redirectUrl);
  },
});

export const config = {
  matcher: ["/home", "/home/:path*", "/protected", "/protected/:path*"],
};
