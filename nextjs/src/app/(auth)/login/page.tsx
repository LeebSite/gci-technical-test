"use client";

import { Suspense, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";
import { Loading } from "@/components/ui/Loading";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const { status } = useAuth();

  useEffect(() => {
    if (status === "authenticated") {
      router.replace("/posts");
    }
  }, [status, router]);

  if (status === "loading" || status === "authenticated") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] p-4">
        <Loading label="Loading GarudaPost..." />
      </div>
    );
  }

  return (
    <AuthShell>
      <Suspense fallback={<Loading label="Loading login form..." />}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
