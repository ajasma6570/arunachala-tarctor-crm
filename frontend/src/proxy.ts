import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

const protectedRoutes = [
    "/dashboard",
    "/customers",
    "/call-register",
    "/notifications",
    "/user-management",
];

export async function proxy(req: NextRequest) {
    const token = await getToken({ req });
    const pathname = req.nextUrl.pathname;

    const isProtectedRoute = protectedRoutes.some((route) =>
        pathname.startsWith(route)
    );

    // Not logged in → block all protected routes
    if (!token && isProtectedRoute) {
        return NextResponse.redirect(new URL("/login", req.url));
    }

    // Admin-only routes
    if (token && pathname.startsWith("/user-management") && token.role !== "ADMIN") {
        return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    // Logged in user should not go back to login
    if (token && pathname === "/login") {
        return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        "/dashboard/:path*",
        "/customers/:path*",
        "/call-register/:path*",
        "/notifications/:path*",
        "/user-management/:path*",
        "/login",
    ],
};