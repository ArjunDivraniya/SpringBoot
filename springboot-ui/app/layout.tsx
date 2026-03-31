"use client";

import "./globals.css";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsLoggedIn(!!token);
    
    // Redirect to login if not logged in and not on auth pages
    if (!token && !pathname.startsWith("/login") && !pathname.startsWith("/register")) {
      router.push("/login");
    }
  }, [pathname, router]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("apiKey");
    setIsLoggedIn(false);
    router.push("/login");
  };

  const navLinks = [
    { name: "Dashboard", path: "/dashboard" },
    { name: "Rate Limits", path: "/rate-limits" },
    { name: "Logs", path: "/logs" },
    { name: "API Key", path: "/api-key" },
  ];

  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        {isLoggedIn && !pathname.startsWith("/login") && !pathname.startsWith("/register") && (
          <nav className="nav">
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--primary)' }}></div>
              <h3 className="text-gradient">LimitlessAPI</h3>
            </div>
            <div className="nav-links">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  href={link.path}
                  className={pathname === link.path ? "active" : ""}
                >
                  {link.name}
                </Link>
              ))}
              <button onClick={handleLogout} style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', fontWeight: 500 }}>
                Logout
              </button>
            </div>
          </nav>
        )}
        <main style={{ padding: "40px" }}>{children}</main>
      </body>
    </html>
  );
}
