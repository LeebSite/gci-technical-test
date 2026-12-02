"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRightOnRectangleIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  EyeIcon,
  EyeSlashIcon,
} from "@heroicons/react/24/outline";
import { useAuth } from "@/context/AuthContext";
import { ApiClientError } from "@/lib/api-client";
import { translateValidationErrors } from "@/lib/validation";

const FRIENDLY_LOGIN_ERROR =
  "Sepertinya email atau password kamu salah. Coba periksa lagi, ya.";

export function LoginForm() {
  const { login } = useAuth();
  const searchParams = useSearchParams();
  const isJustRegistered = searchParams.get("registered") === "1";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [hasCredentialError, setHasCredentialError] = useState(false);
  const [errorShakeKey, setErrorShakeKey] = useState(0);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  function validate(): boolean {
    const errors: Record<string, string[]> = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      errors.email = ["Email wajib diisi."];
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = ["Format email tidak valid."];
    }

    if (!password) {
      errors.password = ["Password wajib diisi."];
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setHasCredentialError(false);

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await login({ email: email.trim(), password });
    } catch (error) {
      if (error instanceof ApiClientError) {
        if (error.status === 401) {
          setFormError(FRIENDLY_LOGIN_ERROR);
          setHasCredentialError(true);
          setFieldErrors({});
          setErrorShakeKey((previous) => previous + 1);
        } else if (error.status === 422) {
          if (error.errors) {
            setFieldErrors(translateValidationErrors(error.errors));
          } else {
            setFormError("Periksa kembali email dan password yang kamu masukkan.");
          }
          setErrorShakeKey((previous) => previous + 1);
        } else {
          setFormError(error.message);
          setErrorShakeKey((previous) => previous + 1);
        }
      } else {
        setFormError("Gagal terhubung ke server. Coba beberapa saat lagi.");
        setErrorShakeKey((previous) => previous + 1);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  const emailHasError = hasCredentialError || Boolean(fieldErrors.email);
  const passwordHasError = hasCredentialError || Boolean(fieldErrors.password);

  return (
    <div className="card bg-white border border-[#E2E8F0] rounded-[20px] shadow-[0_20px_45px_rgba(15,42,68,0.12),0_2px_8px_rgba(15,42,68,0.06)] w-full max-w-md overflow-hidden animate-fade-in-up">
      <div className="h-1 w-full bg-[#E31E24]" aria-hidden="true" />
      <div className="card-body p-8 gap-5">
        <div className="text-center space-y-2">
          <div className="flex justify-center lg:hidden">
            <Image
              src="/garudapost-horizontal-merah.svg"
              alt="GarudaPost"
              width={186}
              height={50}
              className="h-11 w-auto"
              priority
            />
          </div>
          <h1 className="text-3xl font-bold text-[#0F2A44] tracking-tight">
            Login
          </h1>
          <p className="text-sm text-slate-600">
            Masuk untuk membaca dan menulis postingan
          </p>
        </div>

        {isJustRegistered && !formError && (
          <div
            role="status"
            className="alert bg-slate-50 border border-slate-200 text-[#0F2A44] rounded-xl text-sm flex items-center gap-2.5"
          >
            <CheckCircleIcon className="w-4 h-4 text-[#E31E24] shrink-0" />
            <span>Registrasi berhasil. Silakan login dengan akunmu.</span>
          </div>
        )}

        {formError && (
          <div
            key={errorShakeKey}
            role="alert"
            className="alert bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-center gap-2.5 animate-shake-once"
          >
            <ExclamationCircleIcon className="w-4 h-4 text-red-600 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="form-control w-full space-y-1.5">
            <label
              htmlFor="email"
              className="block text-sm font-medium text-[#0F2A44]"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              className={`input input-bordered w-full bg-white text-slate-900 rounded-lg transition-all duration-150 focus:outline-none ${emailHasError
                ? "border-red-400 focus:border-[#E31E24] focus:shadow-[0_0_0_3px_rgba(227,30,36,0.15)]"
                : "border-[#CBD5E1] hover:border-[#94A3B8] focus:border-[#E31E24] focus:shadow-[0_0_0_3px_rgba(227,30,36,0.15)]"
                }`}
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setHasCredentialError(false);
              }}
              placeholder="name@example.com"
              required
            />
            {fieldErrors.email?.[0] && (
              <p className="text-red-600 text-xs">{fieldErrors.email[0]}</p>
            )}
          </div>

          <div className="form-control w-full space-y-1.5">
            <label
              htmlFor="password"
              className="block text-sm font-medium text-[#0F2A44]"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                className={`input input-bordered w-full bg-white text-slate-900 rounded-lg transition-all duration-150 focus:outline-none pr-11 ${passwordHasError
                  ? "border-red-400 focus:border-[#E31E24] focus:shadow-[0_0_0_3px_rgba(227,30,36,0.15)]"
                  : "border-[#CBD5E1] hover:border-[#94A3B8] focus:border-[#E31E24] focus:shadow-[0_0_0_3px_rgba(227,30,36,0.15)]"
                  }`}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setHasCredentialError(false);
                }}
                placeholder="Enter your password"
                required
              />
              <button
                type="button"
                aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                className="absolute right-2 top-1/2 -translate-y-1/2 btn btn-ghost btn-xs text-slate-500 hover:text-[#0F2A44]"
                onClick={() => setShowPassword((previous) => !previous)}
              >
                {showPassword ? (
                  <EyeSlashIcon className="w-4 h-4" />
                ) : (
                  <EyeIcon className="w-4 h-4" />
                )}
              </button>
            </div>
            {fieldErrors.password?.[0] && (
              <p className="text-red-600 text-xs">{fieldErrors.password[0]}</p>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary w-full bg-[#E31E24] hover:bg-[#B91C1C] hover:shadow-lg hover:-translate-y-px text-white border-none rounded-lg font-semibold transition-all duration-200 gap-2"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <span className="loading loading-spinner loading-xs" />
            ) : (
              <ArrowRightOnRectangleIcon className="w-4 h-4" />
            )}
            Login
          </button>
        </form>

        <p className="text-sm text-center text-slate-600">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="text-[#E31E24] font-semibold hover:underline transition-colors duration-150"
          >
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
