"use client";

import Dashboard from "@/components/admin/Dashboard";
import Login from "@/components/admin/Login";
import { useCallback, useState } from "react";

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false);

  const handleLogin = useCallback(() => {
    setAuthenticated(true);
  }, []);

  const handleLogout = useCallback(() => {
    setAuthenticated(false);
  }, []);

  return authenticated ? (
    <Dashboard onLogout={handleLogout} />
  ) : (
    <Login onLogin={handleLogin} />
  );
}
