import api from "@/lib/axios";
import type { AllSettings } from "@/types/setting";

// ============================================================
// Config
// ============================================================

const multipartConfig = {
  headers: { "Content-Type": "multipart/form-data" },
};

type MediaResponse = { message: string; url: string };
type MessageResponse = { message: string };

// ============================================================
// Helpers
// ============================================================

const uploadMedia = (endpoint: string) => (file: File) => {
  const form = new FormData();
  form.append("file", file);
  return api.post<MediaResponse>(endpoint, form, multipartConfig);
};

const deleteMedia = (endpoint: string) => () =>
  api.delete<MessageResponse>(endpoint);

// ============================================================
// Service
// ============================================================

export const settingService = {
  /** Get all settings */
  getAll: () => api.get<AllSettings>("/api/settings"),

  /** Update text-based settings (bulk) */
  update: (data: Record<string, string | null>) =>
    api.put<{ message: string; data: AllSettings }>("/api/settings", data),

  /** Upload media */
  uploadLogo: uploadMedia("/api/settings/logo"),
  uploadFavicon: uploadMedia("/api/settings/favicon"),
  uploadOgImage: uploadMedia("/api/settings/og-image"),

  /** Delete media */
  deleteLogo: deleteMedia("/api/settings/logo"),
  deleteFavicon: deleteMedia("/api/settings/favicon"),
  deleteOgImage: deleteMedia("/api/settings/og-image"),
};
