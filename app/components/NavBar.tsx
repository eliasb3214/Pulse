import Link from "next/link";

export default function NavBar({ session, currentPage }: { session: boolean, currentPage: string }) {
  const routes = ["/signin", "/profile", "/logout"];

  // Always hide the current page route.
  // Assumption (based on typical UX + your last sentence):
  // - If logged in, hide "/signin".
  // - If logged out, hide "/profile" and "/logout".
  const hiddenRoutes = new Set<string>([currentPage]);
  if (session) {
    hiddenRoutes.add("/signin");
  } else {
    hiddenRoutes.add("/profile");
    hiddenRoutes.add("/logout");
  }

  const routeLabels: Record<string, string> = {
    "/": "Home",
    "/signin": "Sign in",
    "/profile": "Profile",
    "/logout": "Logout",
  };

  const visibleRoutes = routes.filter((route) => !hiddenRoutes.has(route));

  return (
    <nav
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "20px 32px",
        borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
        backdropFilter: "blur(6px)",
      }}
      aria-label="Primary"
    >
      <Link href="/" style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div
          aria-hidden="true"
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: "linear-gradient(135deg, rgba(141, 84, 255, 1), rgba(88, 214, 255, 1))",
            boxShadow: "0 8px 20px rgba(141, 84, 255, 0.35)",
          }}
        />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 12, letterSpacing: "0.16em", opacity: 0.7 }}>FORGE</span>
          <span style={{ fontSize: 18, fontWeight: 700, color: "#f5f2ff" }}>Pulse</span>
        </div>
      </Link>
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        {visibleRoutes.map((route) => (
          <Link key={route} href={route} style={{ display: "inline-block" }}>
            <button type="button">{routeLabels[route] ?? route}</button>
          </Link>
        ))}
      </div>
    </nav>
  );
}