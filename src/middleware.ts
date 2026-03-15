import { createMiddlewareClient } from "@supabase/auth-helpers-nextjs";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import type { Database } from "@/types/database";

const PUBLIC_ROUTES = ["/", "/login", "/signup", "/reset-password", "/auth/callback"];
const INVITE_PREFIX = "/invite/";

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const supabase = createMiddlewareClient<Database>({ req, res });
  const { data: { session } } = await supabase.auth.getSession();

  const { pathname } = req.nextUrl;

  // Allow public routes and invite links
  if (
    PUBLIC_ROUTES.some((r) => pathname === r || pathname.startsWith(r + "?")) ||
    pathname.startsWith(INVITE_PREFIX) ||
    pathname.startsWith("/api/webhooks")
  ) {
    // Redirect logged-in users away from auth pages
    if (session && ["/login", "/signup"].includes(pathname)) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
    return res;
  }

  // Require auth for all other routes
  if (!session) {
    const redirectUrl = new URL("/login", req.url);
    redirectUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(redirectUrl);
  }

  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
