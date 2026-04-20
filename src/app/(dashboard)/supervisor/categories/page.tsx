import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { CategoriesClient } from "./categories-client";

// JWT payload interface
interface OfficerPayload {
  sub: string;
  username: string;
  name: string;
  role: "officer" | "supervisor";
  officerId: string;
}

// Verify and decode JWT token
async function verifyToken(token: string): Promise<OfficerPayload | null> {
  try {
    const secret = new TextEncoder().encode(
      process.env.JWT_SECRET || "fallback-secret-change-in-production"
    );
    const { jwtVerify } = await import("jose");
    const { payload } = await jwtVerify(token, secret);
    return payload as unknown as OfficerPayload;
  } catch {
    return null;
  }
}

// Get session from cookies
async function getSession(): Promise<OfficerPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth-token")?.value;
  
  if (!token) {
    return null;
  }
  
  return verifyToken(token);
}

export default async function CategoriesPage() {
  const session = await getSession();
  
  if (!session) {
    redirect("/login");
  }
  
  if (session.role !== "supervisor") {
    redirect("/");
  }
  
  // Session verified - render client component with session data
  return <CategoriesClient session={session} />;
}