import api from "@/lib/axios";

// ============================================================
// Types
// ============================================================

export interface ProfileFormData {
  name: string;
  username: string;
  email: string;
}

export interface ChangePasswordData {
  current_password: string;
  new_password: string;
  new_password_confirmation: string;
}

// ============================================================
// Service
// ============================================================

export const profileService = {
  /**
   * Update profile information.
   */
  update: (data: ProfileFormData) => api.put("/api/profile", data),

  /**
   * Update avatar image (base64).
   */
  updateAvatar: (avatar: string) =>
    api.post("/api/profile/avatar", { avatar }),

  /**
   * Change password.
   */
  changePassword: (data: ChangePasswordData) =>
    api.put("/api/profile/password", data),
};
