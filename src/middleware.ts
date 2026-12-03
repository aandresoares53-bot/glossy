import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isLoggedIn = !!req.auth;

  const isPublicPath =
    pathname === "/" ||
    pathname === "/login" ||
    pathname === "/cadastro" ||
    pathname === "/esqueci-senha" ||
    pathname === "/redefinir-senha" ||
    pathname === "/assinatura" ||
    pathname.startsWith("/agenda/") ||   // /agenda/[slug] = página pública de agendamento
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/api/appointments") || // agendamento público usa /api/appointments e /api/appointments/available-times
    pathname.startsWith("/api/services") ||
    pathname.startsWith("/api/reviews") ||
    pathname.startsWith("/avaliar/") ||
    pathname.startsWith("/cancelar/") ||
    pathname.startsWith("/agenda/reagendar") ||
    pathname.startsWith("/api/appointments/reschedule") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname === "/manifest.webmanifest" ||
    pathname === "/manifest.json" ||
    pathname === "/sw.js" ||
    pathname.startsWith("/icon-") ||
    pathname === "/apple-touch-icon.png";

  if (!isLoggedIn && !isPublicPath) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
