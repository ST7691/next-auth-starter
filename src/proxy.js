import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
const privateRoutes = ["/private", "/secret", "/admin"];
const adminRoutes = ["/dashboard", ];
// This function can be marked `async` if using `await` inside
export async function proxy(req) {
  const token = await getToken({ req });

  const reqPath = req.nextUrl.pathname;

  const isAuthenticated = Boolean(token);

  const isUser = token?.role === "user";

  const isAdmin = token?.role === "admin";

  const isPrivate = privateRoutes.some((route) => reqPath.startsWith(route));

  const isAdminRoute = adminRoutes.some((route) => reqPath.startsWith(route));

  // logic for private route only
  if (!isAuthenticated && isPrivate) {
    const loginUrl = new URL("/api/auth/signin", req.url);
    loginUrl.searchParams.set("callbackUrl", reqPath);
    return NextResponse.redirect(loginUrl);
  }

  // logic for admin route
  if (isAuthenticated && !isAdmin && isAdminRoute) {
    return NextResponse.rewrite(new URL("/forbidden", req.url));
  }
  console.log({ isAuthenticated, isUser, reqPath, isPrivate });

  //   return NextResponse.redirect(new URL("/", request.url));
  return NextResponse.next();
}

// Alternatively, you can use a default export:
// export default function proxy(request) { ... }

export const config = {
  matcher: [
    "/private/:path*",
    "/admin/:path*",
    "/secret/:path*",
    "/dashboard/:path*",
  ],
};
