import { auth } from "@/lib/auth";

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isLoggedIn = !!req.auth;
  const role = req.auth?.user?.role;

  if (pathname.startsWith("/admin") && (!isLoggedIn || role !== "ADMIN")) {
    return Response.redirect(new URL(isLoggedIn ? "/" : "/login", req.url));
  }
  if ((pathname.startsWith("/checkout") || pathname.startsWith("/account")) && !isLoggedIn) {
    return Response.redirect(new URL("/login", req.url));
  }
});

export const config = {
  matcher: ["/admin/:path*", "/checkout/:path*", "/account/:path*"],
};
