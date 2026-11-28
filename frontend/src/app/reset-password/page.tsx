"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Notification } from "@/components/ui/Notification";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { apiFetch } from "@/lib/api/client";
import { API_PATHS } from "@/lib/constants/api";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [isTokenLoading, setIsTokenLoading] = useState<boolean>(true);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  useEffect(() => {
    // This will only run on the client, avoiding SSR issues with useSearchParams
    if (typeof window !== 'undefined') {
      const searchParams = new URL(window.location.href).searchParams;
      const tokenFromUrl = searchParams.get("token");
      setToken(tokenFromUrl);
      setIsTokenLoading(false);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isTokenLoading) {
      // Still loading token, prevent form submission
      return;
    }
    if (!token) {
      setNotification({
        message: "Reset token is missing from the URL.",
        type: "error",
      });
      return;
    }

    if (password !== confirmPassword) {
      setNotification({
        message: "Passwords do not match.",
        type: "error",
      });
      return;
    }

    setIsLoading(true);
    setNotification(null);

    try {
      // Use apiFetch to ensure API_ROOT is applied
      await apiFetch(API_PATHS.auth.resetPassword, {
        method: "POST",
        body: {
          token,
          new_password: password,
          confirm_password: confirmPassword,
        },
        auth: false,
      });

      setNotification({
        message: "Password successfully reset. Redirecting to login...",
        type: "success",
      });
      setTimeout(() => {
        router.push("/login");
      }, 3000);
    } catch (error: any) {
      setNotification({
        message: error.message || "An error occurred. Please try again.",
        type: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isTokenLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 border border-slate-200">
          <div className="text-center py-8">
            <div className="text-3xl mb-2">🔐</div>
            <p className="text-xs text-[var(--fg-secondary)]">
              Loading reset token...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 border border-slate-200 text-center">
          <h1 className="text-2xl font-bold text-slate-900 mb-4">Invalid Link</h1>
          <p className="text-slate-600 mb-6">
            The reset link is invalid or has expired. Please request a new one.
          </p>
          <Button onClick={() => router.push("/forgot-password")} className="w-full">
            Request New Link
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 border border-slate-200">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            Set New Password
          </h1>
          <p className="text-slate-600">
            Please enter your new password below.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label htmlFor="password" className="text-sm font-medium text-slate-700 block">
              New Password
            </label>
            <Input
              id="password"
              type="password"
              placeholder="Min 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="confirmPassword" className="text-sm font-medium text-slate-700 block">
              Confirm New Password
            </label>
            <Input
              id="confirmPassword"
              type="password"
              placeholder="Repeat password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              disabled={isLoading}
            />
          </div>

          <Button
            type="submit"
            className="w-full py-3"
            disabled={isLoading}
          >
            {isLoading ? "Updating..." : "Update Password"}
          </Button>
        </form>
      </div>

      {notification && (
        <Notification
          message={notification.message}
          type={notification.type}
          duration={5000}
          onClose={() => setNotification(null)}
        />
      )}
    </div>
  );
}