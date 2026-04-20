import { NextResponse } from "next/server";

// POST - Logout handler
export async function POST() {
  const response = NextResponse.json({
    success: true,
    message: "Logout successful",
  });

  // Clear the auth token cookie
  response.cookies.set("auth-token", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0, // Expire immediately
    path: "/",
  });

  return response;
}