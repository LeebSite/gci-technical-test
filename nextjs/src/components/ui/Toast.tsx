"use client";

import { useEffect } from "react";
import { CheckCircleIcon, XMarkIcon } from "@heroicons/react/24/outline";

const FLASH_TOAST_KEY = "garudapost_flash_toast";

export function setFlashToast(message: string): void {
  if (typeof window === "undefined") {
    return;
  }

  window.sessionStorage.setItem(FLASH_TOAST_KEY, message);
}

export function consumeFlashToast(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  const message = window.sessionStorage.getItem(FLASH_TOAST_KEY);
  if (message) {
    window.sessionStorage.removeItem(FLASH_TOAST_KEY);
  }

  return message;
}

interface ToastProps {
  message: string | null;
  onClose: () => void;
}

export function Toast({ message, onClose }: ToastProps) {
  useEffect(() => {
    if (!message) {
      return;
    }

    const timer = window.setTimeout(onClose, 3500);
    return () => window.clearTimeout(timer);
  }, [message, onClose]);

  if (!message) {
    return null;
  }

  return (
    <div className="toast toast-bottom toast-end z-50">
      <div
        role="status"
        className="alert bg-white border border-red-200 text-[#0F2A44] shadow-md rounded-xl animate-fade-in-up flex items-center gap-2.5 px-4 py-3"
      >
        <CheckCircleIcon className="w-4 h-4 text-[#E31E24] shrink-0" />
        <span className="text-sm font-medium">{message}</span>
        <button
          type="button"
          aria-label="Close notification"
          className="btn btn-ghost btn-xs text-slate-400 hover:text-slate-700"
          onClick={onClose}
        >
          <XMarkIcon className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
