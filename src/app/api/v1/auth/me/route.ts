import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

// GET - Get current authenticated user
export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("auth-token")?.value;

    if (!token) {
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 401 }
      );
    }

    const secret = new TextEncoder().encode(
      process.env.JWT_SECRET || "fallback-secret-change-in-production"
    );

    const { payload } = await jwtVerify(token, secret);

    return NextResponse.json({
      user: {
        id: payload.sub,
        username: payload.username,
        name: payload.name,
        role: payload.role,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Invalid token" },
      { status: 401 }
    );
  }
}