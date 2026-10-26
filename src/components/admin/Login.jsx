"use client";

import { useState } from "react";
import { Key } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { adminApi } from "@/helpers/api";

export default function Login({ onLogin }) {
  const [pw, setPw] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    setPw(pw.trim());
    if (!pw || loading) return;

    setLoading(true);

    try {
      await adminApi.login(pw);

      toast.add({
        title: "Logged in successfully",
        type: "success",
      });

      onLogin();
    } catch (error) {
      toast.add({
        title: error?.status === 401 ? "Invalid secret key" : "Login failed",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-4 font-fredoka text-bakery-darker">
      <form onSubmit={handleLogin} className="w-full max-w-md rounded-2xl p-8">
        <div className="mb-4 sm:mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-[#F2E4E3]">
            <Key className="size-5 sm:size-7 text-bakery-darker" />
          </div>

          <h1 className="font-dynapuff text-2xl sm:text-3xl font-bold">
            Admin Login
          </h1>

          <p className="mt-1 text-sm sm:text-base font-medium text-[#7C5B5E]/80">
            Enter secret key to access bakery management
          </p>
        </div>

        <div className="space-y-3 sm:space-y-4">
          <input
            type="password"
            required
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            placeholder="Enter secret key"
            disabled={loading}
            className="w-full rounded-xl bg-[#F8F3EE] px-4 py-3 outline-none transition-all focus:ring-2 focus:ring-[#c7c6c6] text-base"
          />

          <button
            type="submit"
            disabled={loading}
            className="cursor-pointer rounded-xl bg-[#FFCB59] px-6 py-3 text-sm md:text-base font-semibold text-bakery-darkest transition-all duration-300 hover:-rotate-1 hover:shadow-[0_0_15px_rgba(255,203,89,0.5)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:rotate-0 disabled:hover:shadow-none w-full"
          >
            {loading ? (
              <Spinner className="size-5 sm:size-6 text-bakery-darkest mx-auto" />
            ) : (
              "Access Dashboard"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
