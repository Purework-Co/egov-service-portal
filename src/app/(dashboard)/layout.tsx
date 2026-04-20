import { redirect } from "next/navigation";
import Link from "next/link";
import { cookies } from "next/headers";
import { JWTPayload } from "jose";
import { LogOut, LayoutDashboard, ListChecks, User, Users, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

// JWT payload interface (matching our Officer model)
interface OfficerPayload {
  sub: string;
  username: string;
  name: string;
  role: "officer" | "supervisor";
  officerId: string;
  iat?: number;
  exp?: number;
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

// Sidebar navigation items for Officer (non-supervisor)
const officerNavItems = [
  {
    href: "/requests",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
];

// Supervisor-only navigation
const supervisorNavItems = [
  {
    href: "/supervisor",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    href: "/supervisor/officers",
    label: "Officers",
    icon: Users,
  },
  {
    href: "/supervisor/categories",
    label: "Categories",
    icon: ListChecks,
  },
  {
    href: "/supervisor/reports",
    label: "Reports",
    icon: Users,
  },
];

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  
  // Redirect to login if not authenticated
  if (!session) {
    redirect("/login");
  }
  
  const isSupervisor = session.role === "supervisor";
  
  // Get initials for avatar
  const initials = session.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
  
  return (
    <div className="min-h-screen flex bg-gray-50 dark:bg-gray-900">
      {/* Sidebar */}
      <aside className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 fixed h-full">
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h1 className="text-xl font-bold text-blue-600 dark:text-blue-400">
              eGov Tasks
            </h1>
            <p className="text-sm text-muted-foreground">
              {isSupervisor ? "Supervisor Portal" : "Officer Portal"}
            </p>
          </div>
          
          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2">
            {/* Officer items (non-supervisor) */}
            {!isSupervisor &&
              officerNavItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <item.icon className="w-5 h-5" />
                  {item.label}
                </Link>
              ))}

            {/* Supervisor-only items */}
            {isSupervisor &&
              supervisorNavItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <item.icon className="w-5 h-5" />
                  {item.label}
                </Link>
              ))}
          </nav>
          
          {/* User info and logout */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-3 mb-4">
              <Avatar>
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{session.name}</p>
                <p className="text-xs text-muted-foreground capitalize">
                  {session.role}
                </p>
              </div>
            </div>
            
            <form action={async () => {
              "use server";
              const cookieStore = await cookies();
              cookieStore.delete("auth-token");
              redirect("/login");
            }}>
              <Button
                type="submit"
                variant="outline"
                className="w-full flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </Button>
            </form>
          </div>
        </div>
      </aside>
      
      {/* Main content */}
      <main className="flex-1 ml-64">
        {children}
      </main>
    </div>
  );
}