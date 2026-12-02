"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRightOnRectangleIcon,
  NewspaperIcon,
  PencilSquareIcon,
} from "@heroicons/react/24/outline";
import { useAuth } from "@/context/AuthContext";

const navLinks = [
  { href: "/posts", label: "Posts", icon: NewspaperIcon },
  { href: "/my-posts", label: "My Posts", icon: PencilSquareIcon },
];

export function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await logout();
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <header className="navbar bg-white border-b border-slate-200/80 shadow-sm px-4 sm:px-6 sticky top-0 z-30">
      <div className="container mx-auto max-w-5xl flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 sm:gap-6">
          <Link href="/posts" className="flex items-center">
            <Image
              src="/garudapost-horizontal-merah.svg"
              alt="GarudaPost"
              width={148}
              height={40}
              className="h-9 w-auto"
              priority
            />
          </Link>
          <nav className="flex items-center gap-1" aria-label="Main">
            {navLinks.map((link) => {
              const isActive =
                pathname === link.href ||
                pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex items-center gap-1.5 text-sm font-semibold rounded-lg px-2.5 py-1.5 transition-colors duration-150 ${
                    isActive
                      ? "text-[#0F2A44] bg-slate-100"
                      : "text-slate-600 hover:text-[#E31E24]"
                  }`}
                >
                  <link.icon className="w-4 h-4" />
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {user && (
            <span className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-[#0F2A44] text-white text-xs font-bold flex items-center justify-center">
                {user.name.charAt(0).toUpperCase()}
              </span>
              <span className="text-sm font-medium text-slate-600 hidden sm:inline">
                {user.name}
              </span>
            </span>
          )}
          <button
            type="button"
            className="btn btn-outline btn-sm border-slate-300 text-[#0F2A44] hover:bg-[#0F2A44] hover:text-white hover:border-[#0F2A44] transition-colors duration-150 gap-1.5"
            onClick={handleLogout}
            disabled={isLoggingOut}
          >
            {isLoggingOut ? (
              <span className="loading loading-spinner loading-xs" />
            ) : (
              <ArrowRightOnRectangleIcon className="w-4 h-4" />
            )}
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
