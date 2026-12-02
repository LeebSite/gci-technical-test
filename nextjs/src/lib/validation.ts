const VALIDATION_TRANSLATIONS: Record<string, string> = {
  "The name field is required.": "Nama wajib diisi.",
  "The name field must not be greater than 255 characters.": "Nama maksimal 255 karakter.",
  "The email field is required.": "Email wajib diisi.",
  "The email field must be a valid email address.": "Format email tidak valid.",
  "The email has already been taken.": "Email ini sudah terdaftar.",
  "The password field is required.": "Password wajib diisi.",
  "The password field must be at least 8 characters.": "Password minimal 8 karakter.",
  "The password field confirmation does not match.": "Konfirmasi password tidak cocok.",
  "The title field is required.": "Judul wajib diisi.",
  "The title field must not be greater than 255 characters.": "Judul maksimal 255 karakter.",
  "The content field is required.": "Konten wajib diisi.",
  "The content field must not be greater than 10000 characters.": "Konten maksimal 10000 karakter.",
};

export function translateValidationErrors(
  errors: Record<string, string[]>
): Record<string, string[]> {
  const translated: Record<string, string[]> = {};

  for (const [field, messages] of Object.entries(errors)) {
    translated[field] = messages.map(
      (message) => VALIDATION_TRANSLATIONS[message] ?? message
    );
  }

  return translated;
}
