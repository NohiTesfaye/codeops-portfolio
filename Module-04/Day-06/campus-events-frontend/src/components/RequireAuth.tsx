"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useAuth } from "./AuthProvider";
import Loading from "./Loading";

export default function RequireAuth({
  children,
  next,
}: {
  children: ReactNode;
  next: string;
}) {
  const { user, loading } = useAuth();

  if (loading) return <Loading label="Checking your session..." />;

  if (!user) {
    return (
      <div className="state">
        <h2>Please log in</h2>
        <p>You need an account to create events.</p>
        <div className="actions">
          <Link className="btn btn-primary" href={`/login?next=${encodeURIComponent(next)}`}>Log in</Link>
          <Link className="btn btn-outline" href={`/register?next=${encodeURIComponent(next)}`}>Register</Link>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
