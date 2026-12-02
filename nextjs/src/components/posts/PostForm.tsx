"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ExclamationCircleIcon } from "@heroicons/react/24/outline";
import { ApiClientError } from "@/lib/api-client";
import { translateValidationErrors } from "@/lib/validation";
import type { PostPayload } from "@/types/post";

interface PostFormProps {
  initialValues?: PostPayload;
  submitLabel: string;
  cancelHref: string;
  onSubmit: (payload: PostPayload) => Promise<void>;
}

export function PostForm({
  initialValues,
  submitLabel,
  cancelHref,
  onSubmit,
}: PostFormProps) {
  const [title, setTitle] = useState(initialValues?.title ?? "");
  const [content, setContent] = useState(initialValues?.content ?? "");
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  function validate(): boolean {
    const errors: Record<string, string[]> = {};
    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();

    if (!trimmedTitle) {
      errors.title = ["Judul wajib diisi."];
    } else if (trimmedTitle.length > 255) {
      errors.title = ["Judul maksimal 255 karakter."];
    }

    if (!trimmedContent) {
      errors.content = ["Konten wajib diisi."];
    } else if (trimmedContent.length > 10000) {
      errors.content = ["Konten maksimal 10000 karakter."];
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        content: content.trim(),
      });
    } catch (error) {
      if (error instanceof ApiClientError) {
        if (error.status === 422 && error.errors) {
          setFieldErrors(translateValidationErrors(error.errors));
          setFormError("Periksa kembali data postingan yang kamu isi.");
        } else {
          setFormError(error.message);
        }
      } else {
        setFormError("Gagal menyimpan postingan. Coba beberapa saat lagi.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="card bg-white border border-slate-200/80 rounded-2xl shadow-sm animate-fade-in-up">
      <div className="card-body p-6 sm:p-8">
        {formError && (
          <div
            role="alert"
            className="alert bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm mb-3 flex items-center gap-2.5 animate-shake-once"
          >
            <ExclamationCircleIcon className="w-4 h-4 text-red-600 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div className="form-control w-full space-y-1.5">
            <label
              htmlFor="title"
              className="block text-sm font-medium text-[#0F2A44]"
            >
              Title
            </label>
            <input
              id="title"
              type="text"
              maxLength={255}
              className={`input input-bordered w-full bg-white text-slate-900 rounded-lg transition-colors duration-150 focus:outline-none ${
                fieldErrors.title
                  ? "border-red-300 focus:border-red-400"
                  : "border-slate-300 focus:border-[#E31E24]"
              }`}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Write a clear post title"
              required
            />
            {fieldErrors.title?.[0] && (
              <p className="text-red-600 text-xs">{fieldErrors.title[0]}</p>
            )}
          </div>

          <div className="form-control w-full space-y-1.5">
            <label
              htmlFor="content"
              className="block text-sm font-medium text-[#0F2A44]"
            >
              Content
            </label>
            <textarea
              id="content"
              rows={10}
              maxLength={10000}
              className={`textarea textarea-bordered w-full bg-white text-slate-900 rounded-lg leading-relaxed transition-colors duration-150 focus:outline-none ${
                fieldErrors.content
                  ? "border-red-300 focus:border-red-400"
                  : "border-slate-300 focus:border-[#E31E24]"
              }`}
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Write your article or thoughts here..."
              required
            />
            {fieldErrors.content?.[0] && (
              <p className="text-red-600 text-xs">{fieldErrors.content[0]}</p>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Link
              href={cancelHref}
              className="btn btn-outline border-slate-300 text-slate-700 hover:bg-slate-100 hover:text-slate-900 rounded-lg transition-colors duration-150"
            >
              Cancel
            </Link>
            <button
              type="submit"
              className="btn btn-primary bg-[#E31E24] hover:bg-[#B91C1C] text-white border-none rounded-lg font-semibold transition-colors duration-150"
              disabled={isSubmitting}
            >
              {isSubmitting && (
                <span className="loading loading-spinner loading-xs" />
              )}
              {submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
