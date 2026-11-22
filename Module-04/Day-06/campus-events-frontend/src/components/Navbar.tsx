"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "./AuthProvider";

const links = [
  { href: "/", label: "Home" },
  { href: "/events", label: "Events" },
  { href: "/create-event", label: "Create" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();

  async function handleLogout() {
    await logout();
    router.push("/");
  }

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link href="/" className="brand">🎓 CAMPUS EVENTS</Link>
        <nav className="nav-links">
          {links.map((l) => {
            const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
            return (
              <Link key={l.href} href={l.href} className={active ? "active" : ""}>
                {l.label}
              </Link>
            );
          })}
        </nav>
        <div className="nav-auth">
          {!loading &&
            (user ? (
              <>
                <span className="muted">{user.email}</span>
                <button className="btn btn-outline" onClick={handleLogout}>Logout</button>
              </>
            ) : (
              <>
                <Link href="/login">Login</Link>
                <Link className="btn btn-primary" href="/register">Register</Link>
              </>
            ))}
        </div>
      </div>
    </header>
  );
}
