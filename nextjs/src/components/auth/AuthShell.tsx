"use client";

import Image from "next/image";
import type { ReactNode } from "react";

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen grid lg:grid-cols-2">
      <section className="hidden lg:flex flex-col justify-center bg-[#0F2A44] text-white p-12 auth-brand-panel relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-20 w-80 h-80 rounded-full bg-[rgba(227,30,36,0.18)] blur-[60px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-20 w-80 h-80 rounded-full bg-[rgba(255,255,255,0.06)] blur-[60px]"
        />

        <div className="relative z-10 max-w-md">
          <Image
            src="/garudapost-horizontal-putih-merah.svg"
            alt="GarudaPost"
            width={186}
            height={50}
            className="h-11 w-auto"
            priority
          />
          <h1 className="mt-10 text-5xl font-bold leading-tight tracking-tight">
            Tulis, baca, dan kelola postinganmu.
          </h1>
          <p className="mt-3 text-base text-slate-300 leading-relaxed">
            GarudaPost adalah aplikasi manajemen postingan sederhana. Kamu
            bisa membaca semua postingan, menulis postinganmu, dan bebas
            mengubah yang kamu tulis.
          </p>
          <div
            aria-hidden="true"
            className="mt-6 w-10 h-1 rounded-full bg-[#E31E24]"
          />
        </div>
      </section>

      <section className="flex items-center justify-center p-4 sm:p-8 bg-linear-to-br from-[#EDF1F7] to-[#F8FAFC]">
        {children}
      </section>
    </main>
  );
}
