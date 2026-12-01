import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isLoggedIn = !!req.auth;

  const publicPaths = ["/", "/login", "/cadastro", "/agenda", "/esqueci-senha", "/redefinir-senha"];
  const isPublicPath =
    publicPaths.some((p) => pathname === p) ||
    pathname.startsWith("/agenda/") ||
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/api/appointments/public") ||
    pathname.startsWith("/api/services/public") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon");

  if (!isLoggedIn && !isPublicPath) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
